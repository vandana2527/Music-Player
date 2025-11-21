import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Shuffle, Repeat, Music } from 'lucide-react';

const App = () => {
  const [playlist] = useState([
    {
      id: 1,
      title: "Midnight Dreams",
      artist: "Luna Echo",
      duration: 234,
      cover: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&h=400&fit=crop",
      audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
    },
    {
      id: 2,
      title: "Neon Lights",
      artist: "Synthwave Collective",
      duration: 198,
      cover: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=400&h=400&fit=crop",
      audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
    },
    {
      id: 3,
      title: "Ocean Waves",
      artist: "Ambient Sounds",
      duration: 267,
      cover: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=400&h=400&fit=crop",
      audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"
    },
    {
      id: 4,
      title: "Electric Soul",
      artist: "DJ Voltage",
      duration: 212,
      cover: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=400&fit=crop",
      audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3"
    },
    {
      id: 5,
      title: "Summer Breeze",
      artist: "Acoustic Dreams",
      duration: 189,
      cover: "https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=400&h=400&fit=crop",
      audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3"
    }
  ]);

  const [currentTrack, setCurrentTrack] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [isMuted, setIsMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [visualBars, setVisualBars] = useState(Array(20).fill(0));

  const audioRef = useRef(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateTime = () => setCurrentTime(audio.currentTime);
    const updateDuration = () => setDuration(audio.duration);
    const handleEnded = () => {
      if (repeat) {
        audio.currentTime = 0;
        audio.play();
      } else {
        handleNext();
      }
    };

    audio.addEventListener('timeupdate', updateTime);
    audio.addEventListener('loadedmetadata', updateDuration);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', updateTime);
      audio.removeEventListener('loadedmetadata', updateDuration);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [currentTrack, repeat]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (isPlaying) {
      const interval = setInterval(() => {
        setVisualBars(Array(20).fill(0).map(() => Math.random()));
      }, 100);
      return () => clearInterval(interval);
    } else {
      setVisualBars(Array(20).fill(0));
    }
  }, [isPlaying]);

  const togglePlay = () => {
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleNext = () => {
    if (shuffle) {
      const randomIndex = Math.floor(Math.random() * playlist.length);
      setCurrentTrack(randomIndex);
    } else {
      setCurrentTrack((prev) => (prev + 1) % playlist.length);
    }
    setIsPlaying(true);
  };

  const handlePrev = () => {
    if (currentTime > 3) {
      audioRef.current.currentTime = 0;
    } else {
      setCurrentTrack((prev) => (prev - 1 + playlist.length) % playlist.length);
      setIsPlaying(true);
    }
  };

  const handleSeek = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    audioRef.current.currentTime = percent * duration;
  };

  const formatTime = (time) => {
    if (isNaN(time)) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleTrackClick = (index) => {
    setCurrentTrack(index);
    setIsPlaying(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
      <div className="w-full max-w-5xl bg-black/30 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/10 overflow-hidden">
        <div className="grid md:grid-cols-2 gap-6 p-8">
          {/* Left Panel - Now Playing */}
          <div className="flex flex-col items-center space-y-6">
            <div className="relative w-full aspect-square rounded-2xl overflow-hidden shadow-2xl group">
              <img
                src={playlist[currentTrack].cover}
                alt={playlist[currentTrack].title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              {isPlaying && (
                <div className="absolute bottom-0 left-0 right-0 flex justify-center items-end space-x-1 p-4">
                  {visualBars.map((height, i) => (
                    <div
                      key={i}
                      className="w-2 bg-gradient-to-t from-purple-500 to-pink-500 rounded-full transition-all duration-100"
                      style={{ height: `${20 + height * 60}px` }}
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="text-center w-full">
              <h2 className="text-3xl font-bold text-white mb-2">
                {playlist[currentTrack].title}
              </h2>
              <p className="text-purple-300 text-lg">{playlist[currentTrack].artist}</p>
            </div>

            {/* Progress Bar */}
            <div className="w-full space-y-2">
              <div
                className="h-2 bg-white/10 rounded-full cursor-pointer overflow-hidden"
                onClick={handleSeek}
              >
                <div
                  className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all"
                  style={{ width: `${(currentTime / duration) * 100 || 0}%` }}
                />
              </div>
              <div className="flex justify-between text-sm text-white/60">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-center space-x-6">
              <button
                onClick={() => setShuffle(!shuffle)}
                className={`p-2 rounded-full transition-all ${
                  shuffle ? 'text-purple-400' : 'text-white/50 hover:text-white'
                }`}
              >
                <Shuffle size={20} />
              </button>
              <button
                onClick={handlePrev}
                className="p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all"
              >
                <SkipBack size={24} />
              </button>
              <button
                onClick={togglePlay}
                className="p-5 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white shadow-lg transition-all transform hover:scale-105"
              >
                {isPlaying ? <Pause size={32} /> : <Play size={32} className="ml-1" />}
              </button>
              <button
                onClick={handleNext}
                className="p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all"
              >
                <SkipForward size={24} />
              </button>
              <button
                onClick={() => setRepeat(!repeat)}
                className={`p-2 rounded-full transition-all ${
                  repeat ? 'text-purple-400' : 'text-white/50 hover:text-white'
                }`}
              >
                <Repeat size={20} />
              </button>
            </div>

            {/* Volume Control */}
            <div className="flex items-center space-x-3 w-full max-w-xs">
              <button
                onClick={() => setIsMuted(!isMuted)}
                className="text-white/70 hover:text-white transition-colors"
              >
                {isMuted || volume === 0 ? <VolumeX size={20} /> : <Volume2 size={20} />}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={isMuted ? 0 : volume}
                onChange={(e) => {
                  setVolume(parseFloat(e.target.value));
                  setIsMuted(false);
                }}
                className="flex-1 h-2 bg-white/10 rounded-full appearance-none cursor-pointer"
                style={{
                  background: `linear-gradient(to right, rgb(168, 85, 247) 0%, rgb(236, 72, 153) ${volume * 100}%, rgba(255,255,255,0.1) ${volume * 100}%, rgba(255,255,255,0.1) 100%)`
                }}
              />
            </div>
          </div>

          {/* Right Panel - Playlist */}
          <div className="flex flex-col">
            <h3 className="text-2xl font-bold text-white mb-4 flex items-center">
              <Music className="mr-2" />
              Playlist
            </h3>
            <div className="space-y-2 overflow-y-auto max-h-[600px] pr-2 custom-scrollbar">
              {playlist.map((track, index) => (
                <div
                  key={track.id}
                  onClick={() => handleTrackClick(index)}
                  className={`flex items-center space-x-4 p-3 rounded-xl cursor-pointer transition-all ${
                    currentTrack === index
                      ? 'bg-gradient-to-r from-purple-500/30 to-pink-500/30 border border-purple-500/50'
                      : 'bg-white/5 hover:bg-white/10'
                  }`}
                >
                  <img
                    src={track.cover}
                    alt={track.title}
                    className="w-16 h-16 rounded-lg object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="text-white font-semibold truncate">{track.title}</h4>
                    <p className="text-white/60 text-sm truncate">{track.artist}</p>
                  </div>
                  <span className="text-white/40 text-sm">{formatTime(track.duration)}</span>
                  {currentTrack === index && isPlaying && (
                    <div className="flex space-x-0.5">
                      {[...Array(3)].map((_, i) => (
                        <div
                          key={i}
                          className="w-1 bg-purple-500 rounded-full animate-pulse"
                          style={{
                            height: '16px',
                            animationDelay: `${i * 0.15}s`,
                            animationDuration: '0.6s'
                          }}
                        />
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <audio ref={audioRef} src={playlist[currentTrack].audio} />

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(168, 85, 247, 0.5);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(168, 85, 247, 0.7);
        }
        input[type="range"]::-webkit-slider-thumb {
          appearance: none;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: white;
          cursor: pointer;
          box-shadow: 0 2px 4px rgba(0,0,0,0.3);
        }
        input[type="range"]::-moz-range-thumb {
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: white;
          cursor: pointer;
          border: none;
          box-shadow: 0 2px 4px rgba(0,0,0,0.3);
        }
      `}</style>
    </div>
  );
};

export default App;