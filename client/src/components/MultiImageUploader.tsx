import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { 
  Upload,
  X,
  Star,
  Image,
  Plus,
  ArrowUp,
  ArrowDown,
  Eye,
  Trash2,
  Check,
  AlertCircle,
  Loader2
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ImageInfo {
  id: string;
  url: string;
  file?: File;
  uploading?: boolean;
  uploaded?: boolean;
  isPrimary?: boolean;
  altText?: string;
}

interface MultiImageUploaderProps {
  images: ImageInfo[];
  onImagesChange: (images: ImageInfo[] | ((prev: ImageInfo[]) => ImageInfo[])) => void;
  maxImages?: number;
  maxFileSize?: number; // in bytes
  acceptedFormats?: string[];
  showAltText?: boolean;
  className?: string;
}

export default function MultiImageUploader({
  images,
  onImagesChange,
  maxImages = 10,
  maxFileSize = 5 * 1024 * 1024, // 5MB
  acceptedFormats = ['image/jpeg', 'image/png', 'image/webp'],
  showAltText = true,
  className = "",
}: MultiImageUploaderProps) {
  const [dragActive, setDragActive] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const validateFile = (file: File): string | null => {
    if (!acceptedFormats.includes(file.type)) {
      return `File type ${file.type} is not supported. Please use ${acceptedFormats.join(', ')}.`;
    }
    if (file.size > maxFileSize) {
      return `File size exceeds ${Math.round(maxFileSize / 1024 / 1024)}MB limit.`;
    }
    return null;
  };

  const uploadImage = async (file: File): Promise<string> => {
    try {
      // Get upload URL from backend
      const response = await fetch('/api/admin/product-images/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to get upload URL');
      }

      const { uploadURL, imageId } = await response.json();

      // Upload file to object storage
      const uploadResponse = await fetch(uploadURL, {
        method: 'PUT',
        body: file,
        headers: {
          'Content-Type': file.type,
        },
      });

      if (!uploadResponse.ok) {
        throw new Error('Failed to upload image');
      }

      // Set image as public and get serve URL
      const publicResponse = await fetch('/api/admin/product-images/public', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ imageId }),
      });

      if (!publicResponse.ok) {
        throw new Error('Failed to make image public');
      }

      const { imageUrl } = await publicResponse.json();
      return imageUrl;
    } catch (error) {
      console.error('Upload error:', error);
      throw error;
    }
  };

  const handleFiles = async (files: FileList) => {
    const fileArray = Array.from(files);
    
    if (images.length + fileArray.length > maxImages) {
      toast({
        title: "Too many images",
        description: `Maximum ${maxImages} images allowed`,
        variant: "destructive",
      });
      return;
    }

    const newImages: ImageInfo[] = [];

    for (const file of fileArray) {
      const error = validateFile(file);
      if (error) {
        toast({
          title: "Invalid file",
          description: error,
          variant: "destructive",
        });
        continue;
      }

      const tempId = `temp-${Date.now()}-${Math.random()}`;
      const tempUrl = URL.createObjectURL(file);
      
      newImages.push({
        id: tempId,
        url: tempUrl,
        file,
        uploading: true,
        uploaded: false,
        isPrimary: images.length === 0 && newImages.length === 0, // First image is primary
      });
    }

    // Add images with uploading state
    onImagesChange([...images, ...newImages]);

    // Upload each image
    for (let i = 0; i < newImages.length; i++) {
      const imageInfo = newImages[i];
      try {
        const uploadedUrl = await uploadImage(imageInfo.file!);
        
        // Update the specific image
        onImagesChange((prevImages: ImageInfo[]) => 
          prevImages.map((img: ImageInfo) => 
            img.id === imageInfo.id 
              ? { 
                  ...img, 
                  url: uploadedUrl,
                  uploading: false, 
                  uploaded: true,
                  file: undefined // Remove file reference after upload
                }
              : img
          )
        );

        toast({
          title: "Image uploaded",
          description: "Image uploaded successfully",
        });
      } catch (error) {
        // Remove failed upload
        onImagesChange((prevImages: ImageInfo[]) => 
          prevImages.filter((img: ImageInfo) => img.id !== imageInfo.id)
        );
        
        toast({
          title: "Upload failed",
          description: "Failed to upload image. Please try again.",
          variant: "destructive",
        });
      }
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

  const removeImage = (index: number) => {
    const newImages = [...images];
    const removedImage = newImages[index];
    
    // If removing primary image, make next image primary
    if (removedImage.isPrimary && newImages.length > 1) {
      const nextIndex = index === newImages.length - 1 ? index - 1 : index + 1;
      newImages[nextIndex].isPrimary = true;
    }
    
    newImages.splice(index, 1);
    onImagesChange(newImages);

    // Cleanup object URL if it's a temp file
    if (removedImage.url.startsWith('blob:')) {
      URL.revokeObjectURL(removedImage.url);
    }
  };

  const setPrimaryImage = (index: number) => {
    const newImages = images.map((img, i) => ({
      ...img,
      isPrimary: i === index,
    }));
    onImagesChange(newImages);
  };

  const moveImage = (fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= images.length) return;
    
    const newImages = [...images];
    const [movedImage] = newImages.splice(fromIndex, 1);
    newImages.splice(toIndex, 0, movedImage);
    onImagesChange(newImages);
  };

  const updateAltText = (index: number, altText: string) => {
    const newImages = [...images];
    newImages[index].altText = altText;
    onImagesChange(newImages);
  };

  const openImageModal = (index: number) => {
    setSelectedImageIndex(index);
    setShowImageModal(true);
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Upload Area */}
      <div
        className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
          dragActive 
            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/10' 
            : 'border-gray-300 dark:border-gray-600 hover:border-gray-400'
        } ${images.length >= maxImages ? 'opacity-50 pointer-events-none' : ''}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        data-testid="image-upload-area"
      >
        <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <h3 className="text-lg font-semibold mb-2">Upload Product Images</h3>
        <p className="text-gray-600 dark:text-gray-400 mb-4">
          Drag and drop images here, or click to select files
        </p>
        <p className="text-sm text-gray-500 mb-4">
          Supports JPEG, PNG, WebP up to {Math.round(maxFileSize / 1024 / 1024)}MB each
        </p>
        <Button 
          onClick={() => fileInputRef.current?.click()}
          disabled={images.length >= maxImages}
          data-testid="button-select-images"
        >
          <Plus className="mr-2 h-4 w-4" />
          Select Images ({images.length}/{maxImages})
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept={acceptedFormats.join(',')}
          onChange={handleFileInput}
          className="hidden"
          data-testid="file-input"
        />
      </div>

      {/* Image Grid */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {images.map((image, index) => (
            <Card key={image.id} className="relative group overflow-hidden">
              <CardContent className="p-2">
                {/* Image Preview */}
                <div className="aspect-square relative bg-gray-100 dark:bg-gray-800 rounded overflow-hidden">
                  <img
                    src={image.url}
                    alt={image.altText || `Product image ${index + 1}`}
                    className="w-full h-full object-cover"
                    data-testid={`image-preview-${index}`}
                  />
                  
                  {/* Upload Status Overlay */}
                  {image.uploading && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                      <div className="text-white text-center">
                        <Loader2 className="mx-auto h-6 w-6 animate-spin mb-2" />
                        <span className="text-sm">Uploading...</span>
                      </div>
                    </div>
                  )}

                  {image.uploaded && (
                    <div className="absolute top-2 right-2">
                      <div className="bg-green-500 text-white rounded-full p-1">
                        <Check className="h-3 w-3" />
                      </div>
                    </div>
                  )}

                  {/* Primary Badge */}
                  {image.isPrimary && (
                    <div className="absolute top-2 left-2">
                      <Badge variant="default" className="text-xs">
                        <Star className="h-3 w-3 mr-1 fill-current" />
                        Primary
                      </Badge>
                    </div>
                  )}

                  {/* Action Overlay */}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                    <div className="flex items-center space-x-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => openImageModal(index)}
                        data-testid={`button-preview-${index}`}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      {!image.isPrimary && (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => setPrimaryImage(index)}
                          data-testid={`button-set-primary-${index}`}
                        >
                          <Star className="h-4 w-4" />
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => removeImage(index)}
                        data-testid={`button-remove-${index}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Image Controls */}
                <div className="mt-2 space-y-2">
                  {/* Move Controls */}
                  <div className="flex justify-between items-center">
                    <div className="flex space-x-1">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => moveImage(index, index - 1)}
                        disabled={index === 0}
                        data-testid={`button-move-left-${index}`}
                      >
                        <ArrowUp className="h-3 w-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => moveImage(index, index + 1)}
                        disabled={index === images.length - 1}
                        data-testid={`button-move-right-${index}`}
                      >
                        <ArrowDown className="h-3 w-3" />
                      </Button>
                    </div>
                    <span className="text-xs text-gray-500">#{index + 1}</span>
                  </div>

                  {/* Alt Text Input */}
                  {showAltText && (
                    <Input
                      placeholder="Alt text..."
                      value={image.altText || ''}
                      onChange={(e) => updateAltText(index, e.target.value)}
                      className="text-xs"
                      data-testid={`input-alt-text-${index}`}
                    />
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Image Preview Modal */}
      <Dialog open={showImageModal} onOpenChange={setShowImageModal}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>
              Image Preview - #{(selectedImageIndex ?? 0) + 1}
              {images[selectedImageIndex ?? 0]?.isPrimary && " (Primary)"}
            </DialogTitle>
          </DialogHeader>
          {selectedImageIndex !== null && (
            <div className="space-y-4">
              <div className="relative bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden">
                <img
                  src={images[selectedImageIndex].url}
                  alt={images[selectedImageIndex].altText || `Product image ${selectedImageIndex + 1}`}
                  className="w-full max-h-96 object-contain"
                />
              </div>
              
              {showAltText && (
                <div>
                  <Label htmlFor="modal-alt-text">Alt Text</Label>
                  <Input
                    id="modal-alt-text"
                    value={images[selectedImageIndex].altText || ''}
                    onChange={(e) => updateAltText(selectedImageIndex, e.target.value)}
                    placeholder="Describe this image for accessibility..."
                    className="mt-2"
                  />
                </div>
              )}

              <div className="flex justify-between items-center">
                <div className="flex space-x-2">
                  {!images[selectedImageIndex].isPrimary && (
                    <Button
                      onClick={() => {
                        setPrimaryImage(selectedImageIndex);
                        setShowImageModal(false);
                      }}
                    >
                      <Star className="mr-2 h-4 w-4" />
                      Set as Primary
                    </Button>
                  )}
                </div>
                
                <Button
                  variant="destructive"
                  onClick={() => {
                    removeImage(selectedImageIndex);
                    setShowImageModal(false);
                  }}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Remove Image
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Summary */}
      {images.length > 0 && (
        <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
          <span>
            {images.length} image{images.length !== 1 ? 's' : ''} uploaded
          </span>
          <span>
            Primary: {images.find(img => img.isPrimary)?.altText || `Image ${images.findIndex(img => img.isPrimary) + 1}`}
          </span>
        </div>
      )}
    </div>
  );
}