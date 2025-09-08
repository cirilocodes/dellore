import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { 
  Upload,
  X,
  Video,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Loader2,
  Check,
  AlertCircle,
  FileVideo
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface VideoInfo {
  id: string;
  url: string;
  file?: File;
  uploading?: boolean;
  uploaded?: boolean;
  thumbnail?: string;
  duration?: number;
  size?: number;
  name?: string;
}

interface VideoUploaderProps {
  video: VideoInfo | null;
  onVideoChange: (video: VideoInfo | null) => void;
  maxFileSize?: number; // in bytes
  acceptedFormats?: string[];
  className?: string;
}

export default function VideoUploader({
  video,
  onVideoChange,
  maxFileSize = 100 * 1024 * 1024, // 100MB
  acceptedFormats = ['video/mp4', 'video/webm', 'video/quicktime', 'video/x-msvideo'],
  className = "",
}: VideoUploaderProps) {
  const [dragActive, setDragActive] = useState(false);
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [uploadProgress, setUploadProgress] = useState(0);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { toast } = useToast();

  const validateFile = (file: File): string | null => {
    if (!acceptedFormats.includes(file.type)) {
      return `File type ${file.type} is not supported. Please use MP4, WebM, or MOV formats.`;
    }
    if (file.size > maxFileSize) {
      return `File size exceeds ${Math.round(maxFileSize / 1024 / 1024)}MB limit.`;
    }
    return null;
  };

  const generateThumbnail = (videoFile: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const video = document.createElement('video');
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      video.addEventListener('loadedmetadata', () => {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        
        video.currentTime = Math.min(2, video.duration / 4); // Thumbnail at 2s or 1/4 duration
      });
      
      video.addEventListener('seeked', () => {
        ctx?.drawImage(video, 0, 0);
        const thumbnail = canvas.toDataURL('image/jpeg', 0.8);
        resolve(thumbnail);
      });
      
      video.addEventListener('error', reject);
      video.src = URL.createObjectURL(videoFile);
    });
  };

  const uploadVideo = async (file: File): Promise<string> => {
    try {
      setUploadProgress(0);

      // Get upload URL from backend
      const response = await fetch('/api/admin/product-videos/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to get upload URL');
      }

      const { uploadURL, videoId } = await response.json();

      // Upload file to object storage with progress tracking
      const xhr = new XMLHttpRequest();
      
      return new Promise((resolve, reject) => {
        xhr.upload.addEventListener('progress', (e) => {
          if (e.lengthComputable) {
            const progress = (e.loaded / e.total) * 100;
            setUploadProgress(progress);
          }
        });

        xhr.addEventListener('load', async () => {
          if (xhr.status === 200) {
            try {
              // Set video as public and get serve URL
              const publicResponse = await fetch('/api/admin/product-videos/public', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({ videoId }),
              });

              if (!publicResponse.ok) {
                throw new Error('Failed to make video public');
              }

              const { videoUrl } = await publicResponse.json();
              resolve(videoUrl);
            } catch (error) {
              reject(error);
            }
          } else {
            reject(new Error('Upload failed'));
          }
        });

        xhr.addEventListener('error', () => {
          reject(new Error('Upload failed'));
        });

        xhr.open('PUT', uploadURL);
        xhr.setRequestHeader('Content-Type', file.type);
        xhr.send(file);
      });
    } catch (error) {
      console.error('Upload error:', error);
      throw error;
    }
  };

  const handleFiles = async (files: FileList) => {
    const file = files[0];
    if (!file) return;

    const error = validateFile(file);
    if (error) {
      toast({
        title: "Invalid file",
        description: error,
        variant: "destructive",
      });
      return;
    }

    // Generate thumbnail
    let thumbnail = '';
    try {
      thumbnail = await generateThumbnail(file);
    } catch (error) {
      console.warn('Failed to generate thumbnail:', error);
    }

    const tempId = `temp-${Date.now()}`;
    const tempUrl = URL.createObjectURL(file);
    
    const videoInfo: VideoInfo = {
      id: tempId,
      url: tempUrl,
      file,
      uploading: true,
      uploaded: false,
      thumbnail,
      size: file.size,
      name: file.name,
    };

    onVideoChange(videoInfo);

    try {
      const uploadedUrl = await uploadVideo(file);
      
      // Update with uploaded URL
      onVideoChange({
        ...videoInfo,
        url: uploadedUrl,
        uploading: false,
        uploaded: true,
        file: undefined,
      });

      toast({
        title: "Video uploaded",
        description: "Video uploaded successfully",
      });
    } catch (error) {
      onVideoChange(null);
      toast({
        title: "Upload failed",
        description: "Failed to upload video. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFiles(e.target.files);
    }
  };

  const removeVideo = () => {
    if (video?.url.startsWith('blob:')) {
      URL.revokeObjectURL(video.url);
    }
    onVideoChange(null);
  };

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleVolumeChange = (newVolume: number) => {
    if (videoRef.current) {
      videoRef.current.volume = newVolume;
      setVolume(newVolume);
      setIsMuted(newVolume === 0);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  };

  const handleSeek = (time: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const formatTime = (time: number): string => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const formatFileSize = (bytes: number): string => {
    const units = ['B', 'KB', 'MB', 'GB'];
    let size = bytes;
    let unitIndex = 0;
    
    while (size >= 1024 && unitIndex < units.length - 1) {
      size /= 1024;
      unitIndex++;
    }
    
    return `${size.toFixed(1)} ${units[unitIndex]}`;
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {!video && (
        <div
          className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
            dragActive 
              ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/10' 
              : 'border-gray-300 dark:border-gray-600 hover:border-gray-400'
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          data-testid="video-upload-area"
        >
          <Video className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-semibold mb-2">Upload Product Video</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Drag and drop a video here, or click to select
          </p>
          <p className="text-sm text-gray-500 mb-4">
            Supports MP4, WebM, MOV up to {Math.round(maxFileSize / 1024 / 1024)}MB
          </p>
          <Button 
            onClick={() => fileInputRef.current?.click()}
            data-testid="button-select-video"
          >
            <FileVideo className="mr-2 h-4 w-4" />
            Select Video
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept={acceptedFormats.join(',')}
            onChange={handleFileInput}
            className="hidden"
            data-testid="file-input"
          />
        </div>
      )}

      {video && (
        <Card className="relative">
          <CardContent className="p-4">
            <div className="space-y-4">
              {/* Video Preview */}
              <div className="relative bg-black rounded-lg overflow-hidden aspect-video">
                {video.thumbnail && !video.uploaded && (
                  <img
                    src={video.thumbnail}
                    alt="Video thumbnail"
                    className="w-full h-full object-cover"
                  />
                )}
                
                {video.uploaded && (
                  <video
                    src={video.url}
                    className="w-full h-full object-contain"
                    poster={video.thumbnail}
                    data-testid="video-preview"
                  />
                )}

                {/* Upload Overlay */}
                {video.uploading && (
                  <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
                    <div className="text-white text-center space-y-4">
                      <Loader2 className="mx-auto h-8 w-8 animate-spin" />
                      <div className="space-y-2">
                        <p className="text-sm">Uploading video...</p>
                        <Progress value={uploadProgress} className="w-48" />
                        <p className="text-xs">{Math.round(uploadProgress)}%</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Success Overlay */}
                {video.uploaded && (
                  <div className="absolute top-4 right-4">
                    <div className="bg-green-500 text-white rounded-full p-2">
                      <Check className="h-4 w-4" />
                    </div>
                  </div>
                )}

                {/* Play Button Overlay */}
                {video.uploaded && (
                  <button
                    onClick={() => setShowVideoModal(true)}
                    className="absolute inset-0 flex items-center justify-center bg-black/20 hover:bg-black/40 transition-colors group"
                    data-testid="button-play-video"
                  >
                    <div className="bg-white/90 group-hover:bg-white rounded-full p-4">
                      <Play className="h-8 w-8 text-black ml-1" />
                    </div>
                  </button>
                )}
              </div>

              {/* Video Info */}
              <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
                <div className="flex items-center space-x-4">
                  <span>{video.name}</span>
                  {video.size && <span>{formatFileSize(video.size)}</span>}
                  {video.duration && <span>{formatTime(video.duration)}</span>}
                </div>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={removeVideo}
                  data-testid="button-remove-video"
                >
                  <X className="h-4 w-4 mr-1" />
                  Remove
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Video Player Modal */}
      <Dialog open={showVideoModal} onOpenChange={setShowVideoModal}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Video Preview</DialogTitle>
          </DialogHeader>
          {video?.uploaded && (
            <div className="space-y-4">
              <div className="relative bg-black rounded-lg overflow-hidden">
                <video
                  ref={videoRef}
                  src={video.url}
                  className="w-full max-h-96 object-contain"
                  onTimeUpdate={handleTimeUpdate}
                  onLoadedMetadata={handleLoadedMetadata}
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                />
                
                {/* Video Controls */}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
                  <div className="space-y-2">
                    {/* Progress Bar */}
                    <div className="flex items-center space-x-2 text-white text-sm">
                      <span>{formatTime(currentTime)}</span>
                      <div 
                        className="flex-1 h-2 bg-white/30 rounded-full cursor-pointer"
                        onClick={(e) => {
                          const rect = e.currentTarget.getBoundingClientRect();
                          const x = e.clientX - rect.left;
                          const percent = x / rect.width;
                          handleSeek(percent * duration);
                        }}
                      >
                        <div 
                          className="h-full bg-white rounded-full"
                          style={{ width: `${(currentTime / duration) * 100}%` }}
                        />
                      </div>
                      <span>{formatTime(duration)}</span>
                    </div>
                    
                    {/* Control Buttons */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={togglePlay}
                          className="text-white hover:text-white"
                        >
                          {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                        </Button>
                        
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={toggleMute}
                          className="text-white hover:text-white"
                        >
                          {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                        </Button>
                        
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step="0.1"
                          value={volume}
                          onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                          className="w-20"
                        />
                      </div>
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          if (videoRef.current) {
                            videoRef.current.requestFullscreen();
                          }
                        }}
                        className="text-white hover:text-white"
                      >
                        <Maximize className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}