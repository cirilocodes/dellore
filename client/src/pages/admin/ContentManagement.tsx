import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Monitor,
  Plus,
  Edit,
  Trash2,
  Save,
  Eye,
  EyeOff,
  Image,
  Type,
  Layout,
  Settings,
  Upload,
  Link,
  Globe,
  Smartphone,
  Tablet,
  ArrowUp,
  ArrowDown,
  Copy,
  Palette,
  Film,
  Star,
  Users,
  ShoppingBag,
  Award,
  Megaphone,
  Heart,
  MessageSquare
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ContentSection {
  id: string;
  type: 'hero' | 'featured_collections' | 'promotional_banner' | 'testimonials' | 'newsletter' | 'about' | 'social_proof' | 'video_banner' | 'product_showcase' | 'brand_story';
  title: string;
  subtitle?: string;
  content?: string;
  imageUrl?: string;
  videoUrl?: string;
  buttonText?: string;
  buttonLink?: string;
  backgroundColor?: string;
  textColor?: string;
  isVisible: boolean;
  order: number;
  settings: {
    alignment?: 'left' | 'center' | 'right';
    size?: 'small' | 'medium' | 'large';
    showOnMobile?: boolean;
    showOnTablet?: boolean;
    showOnDesktop?: boolean;
    autoplay?: boolean;
    loop?: boolean;
    overlayOpacity?: number;
  };
  createdAt: string;
  updatedAt: string;
}

interface PageLayout {
  id: string;
  pageName: string;
  sections: string[];
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function AdminContentManagement() {
  const [selectedSection, setSelectedSection] = useState<ContentSection | null>(null);
  const [showAddSection, setShowAddSection] = useState(false);
  const [activeTab, setActiveTab] = useState("sections");
  const [previewMode, setPreviewMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch content sections
  const { data: sections = [], isLoading: sectionsLoading } = useQuery({
    queryKey: ['/api/admin/content-sections'],
    queryFn: async () => {
      const response = await fetch('/api/admin/content-sections');
      if (!response.ok) throw new Error('Failed to fetch content sections');
      return response.json() as Promise<ContentSection[]>;
    },
  });

  // Fetch page layouts
  const { data: layouts = [] } = useQuery({
    queryKey: ['/api/admin/page-layouts'],
    queryFn: async () => {
      const response = await fetch('/api/admin/page-layouts');
      if (!response.ok) throw new Error('Failed to fetch page layouts');
      return response.json() as Promise<PageLayout[]>;
    },
  });

  // Create section mutation
  const createSectionMutation = useMutation({
    mutationFn: async (sectionData: Partial<ContentSection>) => {
      const response = await fetch('/api/admin/content-sections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sectionData),
      });
      if (!response.ok) throw new Error('Failed to create content section');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Content section created successfully" });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/content-sections'] });
      setShowAddSection(false);
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create content section", variant: "destructive" });
    },
  });

  // Update section mutation
  const updateSectionMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<ContentSection> }) => {
      const response = await fetch(`/api/admin/content-sections/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (!response.ok) throw new Error('Failed to update content section');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Content section updated successfully" });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/content-sections'] });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update content section", variant: "destructive" });
    },
  });

  // Delete section mutation
  const deleteSectionMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/admin/content-sections/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete content section');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Content section deleted successfully" });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/content-sections'] });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete content section", variant: "destructive" });
    },
  });

  // Reorder sections mutation
  const reorderSectionMutation = useMutation({
    mutationFn: async ({ id, direction }: { id: string; direction: 'up' | 'down' }) => {
      const response = await fetch(`/api/admin/content-sections/${id}/reorder`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ direction }),
      });
      if (!response.ok) throw new Error('Failed to reorder content section');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Content sections reordered successfully" });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/content-sections'] });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to reorder content sections", variant: "destructive" });
    },
  });

  const getSectionIcon = (type: string) => {
    switch (type) {
      case 'hero':
        return <Monitor className="h-4 w-4" />;
      case 'featured_collections':
        return <Layout className="h-4 w-4" />;
      case 'promotional_banner':
        return <Megaphone className="h-4 w-4" />;
      case 'testimonials':
        return <MessageSquare className="h-4 w-4" />;
      case 'newsletter':
        return <Globe className="h-4 w-4" />;
      case 'about':
        return <Users className="h-4 w-4" />;
      case 'social_proof':
        return <Award className="h-4 w-4" />;
      case 'video_banner':
        return <Film className="h-4 w-4" />;
      case 'product_showcase':
        return <ShoppingBag className="h-4 w-4" />;
      case 'brand_story':
        return <Heart className="h-4 w-4" />;
      default:
        return <Type className="h-4 w-4" />;
    }
  };

  const getSectionBadge = (type: string) => {
    const config = {
      hero: { variant: "default" as const, label: "Hero Section" },
      featured_collections: { variant: "secondary" as const, label: "Featured Collections" },
      promotional_banner: { variant: "destructive" as const, label: "Promotional Banner" },
      testimonials: { variant: "outline" as const, label: "Testimonials" },
      newsletter: { variant: "default" as const, label: "Newsletter" },
      about: { variant: "secondary" as const, label: "About Section" },
      social_proof: { variant: "outline" as const, label: "Social Proof" },
      video_banner: { variant: "default" as const, label: "Video Banner" },
      product_showcase: { variant: "secondary" as const, label: "Product Showcase" },
      brand_story: { variant: "outline" as const, label: "Brand Story" },
    };

    const sectionConfig = config[type as keyof typeof config] || config.hero;
    
    return (
      <Badge variant={sectionConfig.variant} className="flex items-center gap-1">
        {getSectionIcon(type)}
        {sectionConfig.label}
      </Badge>
    );
  };

  const duplicateSection = (section: ContentSection) => {
    const { id, ...duplicatedData } = {
      ...section,
      title: `${section.title} (Copy)`,
      isVisible: false,
      order: sections.length + 1,
    };
    createSectionMutation.mutate(duplicatedData);
  };

  const getPreviewIcon = () => {
    switch (previewMode) {
      case 'desktop':
        return <Monitor className="h-4 w-4" />;
      case 'tablet':
        return <Tablet className="h-4 w-4" />;
      case 'mobile':
        return <Smartphone className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Content Management</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage homepage sections and page layouts
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
            <Button
              size="sm"
              variant={previewMode === 'desktop' ? 'default' : 'ghost'}
              onClick={() => setPreviewMode('desktop')}
              data-testid="button-preview-desktop"
            >
              <Monitor className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant={previewMode === 'tablet' ? 'default' : 'ghost'}
              onClick={() => setPreviewMode('tablet')}
              data-testid="button-preview-tablet"
            >
              <Tablet className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant={previewMode === 'mobile' ? 'default' : 'ghost'}
              onClick={() => setPreviewMode('mobile')}
              data-testid="button-preview-mobile"
            >
              <Smartphone className="h-4 w-4" />
            </Button>
          </div>
          <Button onClick={() => setShowAddSection(true)} data-testid="button-add-section">
            <Plus className="mr-2 h-4 w-4" />
            Add Section
          </Button>
        </div>
      </div>

      {/* Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="sections" data-testid="tab-sections">Content Sections</TabsTrigger>
          <TabsTrigger value="layouts" data-testid="tab-layouts">Page Layouts</TabsTrigger>
          <TabsTrigger value="preview" data-testid="tab-preview">Live Preview</TabsTrigger>
        </TabsList>

        {/* Content Sections Tab */}
        <TabsContent value="sections" className="space-y-4">
          {sectionsLoading ? (
            <Card>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="flex items-center justify-between animate-pulse">
                      <div className="flex items-center space-x-4">
                        <div className="h-12 w-12 bg-gray-200 rounded"></div>
                        <div className="space-y-2">
                          <div className="h-4 bg-gray-200 rounded w-32"></div>
                          <div className="h-3 bg-gray-200 rounded w-24"></div>
                        </div>
                      </div>
                      <div className="h-8 bg-gray-200 rounded w-20"></div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  {sections
                    .sort((a, b) => a.order - b.order)
                    .map((section, index) => (
                    <div key={section.id} className="border rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className="relative">
                            <div className="h-12 w-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white">
                              {getSectionIcon(section.type)}
                            </div>
                            <div className="absolute -top-1 -right-1 bg-blue-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                              {section.order}
                            </div>
                          </div>
                          <div className="space-y-1">
                            <div className="flex items-center gap-3">
                              <span className="font-semibold" data-testid={`section-title-${section.id}`}>
                                {section.title}
                              </span>
                              {getSectionBadge(section.type)}
                              {section.isVisible ? (
                                <Badge variant="default">
                                  <Eye className="h-3 w-3 mr-1" />
                                  Visible
                                </Badge>
                              ) : (
                                <Badge variant="secondary">
                                  <EyeOff className="h-3 w-3 mr-1" />
                                  Hidden
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                              {section.subtitle && <span>{section.subtitle}</span>}
                              <div className="flex items-center gap-1">
                                {section.settings.showOnDesktop && <Monitor className="h-3 w-3" />}
                                {section.settings.showOnTablet && <Tablet className="h-3 w-3" />}
                                {section.settings.showOnMobile && <Smartphone className="h-3 w-3" />}
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          {/* Reorder buttons */}
                          <div className="flex flex-col gap-1">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => reorderSectionMutation.mutate({ id: section.id, direction: 'up' })}
                              disabled={index === 0}
                              data-testid={`button-move-up-${section.id}`}
                            >
                              <ArrowUp className="h-3 w-3" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => reorderSectionMutation.mutate({ id: section.id, direction: 'down' })}
                              disabled={index === sections.length - 1}
                              data-testid={`button-move-down-${section.id}`}
                            >
                              <ArrowDown className="h-3 w-3" />
                            </Button>
                          </div>

                          {/* Toggle Visibility */}
                          <Switch
                            checked={section.isVisible}
                            onCheckedChange={(checked) => 
                              updateSectionMutation.mutate({ 
                                id: section.id, 
                                updates: { isVisible: checked } 
                              })
                            }
                            data-testid={`toggle-visible-${section.id}`}
                          />

                          {/* Duplicate */}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => duplicateSection(section)}
                            data-testid={`button-duplicate-${section.id}`}
                          >
                            <Copy className="h-4 w-4" />
                          </Button>

                          {/* Edit */}
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => setSelectedSection(section)}
                                data-testid={`button-edit-${section.id}`}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                              <DialogHeader>
                                <DialogTitle>Edit Content Section - {section.title}</DialogTitle>
                              </DialogHeader>
                              {selectedSection && (
                                <ContentSectionEditModal 
                                  section={selectedSection} 
                                  onSave={(updates) => 
                                    updateSectionMutation.mutate({ 
                                      id: selectedSection.id, 
                                      updates 
                                    })
                                  }
                                />
                              )}
                            </DialogContent>
                          </Dialog>

                          {/* Delete */}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              if (window.confirm('Are you sure you want to delete this content section?')) {
                                deleteSectionMutation.mutate(section.id);
                              }
                            }}
                            data-testid={`button-delete-${section.id}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}

                  {sections.length === 0 && (
                    <div className="text-center py-12">
                      <Layout className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                      <h3 className="text-lg font-semibold mb-2">No content sections yet</h3>
                      <p className="text-gray-600 dark:text-gray-400">
                        Create your first content section to start building your homepage
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Page Layouts Tab */}
        <TabsContent value="layouts" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Layout className="h-5 w-5" />
                Page Layout Management
              </CardTitle>
            </CardHeader>
            <CardContent>
              {layouts.length > 0 ? (
                <div className="space-y-4">
                  {layouts.map((layout) => (
                    <div key={layout.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="flex items-center gap-3">
                            <span className="font-semibold">{layout.pageName}</span>
                            {layout.isDefault && <Badge variant="default">Default</Badge>}
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {layout.sections.length} sections configured
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="outline">
                            <Edit className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Layout className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No page layouts configured</h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Page layouts will be automatically created when you add content sections
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Live Preview Tab */}
        <TabsContent value="preview" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {getPreviewIcon()}
                Live Preview - {previewMode.charAt(0).toUpperCase() + previewMode.slice(1)}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className={`border-2 border-dashed border-gray-200 rounded-lg p-8 ${
                previewMode === 'mobile' ? 'max-w-sm mx-auto' :
                previewMode === 'tablet' ? 'max-w-2xl mx-auto' : ''
              }`}>
                <div className="text-center">
                  <Monitor className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Homepage Preview</h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Live preview showing {sections.filter(s => s.isVisible).length} visible sections
                  </p>
                  <Button className="mt-4" variant="outline">
                    <Globe className="mr-2 h-4 w-4" />
                    Open Live Site
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Add Content Section Modal */}
      <Dialog open={showAddSection} onOpenChange={setShowAddSection}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add New Content Section</DialogTitle>
          </DialogHeader>
          <AddContentSectionModal 
            onSave={(sectionData) => createSectionMutation.mutate(sectionData)}
            existingSectionsCount={sections.length}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Add Content Section Modal Component
function AddContentSectionModal({ 
  onSave, 
  existingSectionsCount 
}: { 
  onSave: (data: Partial<ContentSection>) => void;
  existingSectionsCount: number;
}) {
  const [formData, setFormData] = useState({
    type: 'hero' as ContentSection['type'],
    title: '',
    subtitle: '',
    content: '',
    imageUrl: '',
    videoUrl: '',
    buttonText: '',
    buttonLink: '',
    backgroundColor: '#ffffff',
    textColor: '#000000',
    isVisible: true,
    settings: {
      alignment: 'center' as 'left' | 'center' | 'right',
      size: 'medium' as 'small' | 'medium' | 'large',
      showOnMobile: true,
      showOnTablet: true,
      showOnDesktop: true,
      autoplay: false,
      loop: false,
      overlayOpacity: 0.3,
    },
  });

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="section-type">Section Type *</Label>
          <Select 
            value={formData.type} 
            onValueChange={(value: ContentSection['type']) => 
              setFormData({ ...formData, type: value })
            }
          >
            <SelectTrigger className="mt-2" data-testid="select-section-type">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="hero">Hero Section</SelectItem>
              <SelectItem value="featured_collections">Featured Collections</SelectItem>
              <SelectItem value="promotional_banner">Promotional Banner</SelectItem>
              <SelectItem value="testimonials">Testimonials</SelectItem>
              <SelectItem value="newsletter">Newsletter</SelectItem>
              <SelectItem value="about">About Section</SelectItem>
              <SelectItem value="social_proof">Social Proof</SelectItem>
              <SelectItem value="video_banner">Video Banner</SelectItem>
              <SelectItem value="product_showcase">Product Showcase</SelectItem>
              <SelectItem value="brand_story">Brand Story</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="section-title">Title *</Label>
          <Input
            id="section-title"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="Enter section title"
            className="mt-2"
            data-testid="input-section-title"
          />
        </div>
      </div>

      <div>
        <Label htmlFor="section-subtitle">Subtitle</Label>
        <Input
          id="section-subtitle"
          value={formData.subtitle}
          onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
          placeholder="Enter section subtitle"
          className="mt-2"
          data-testid="input-section-subtitle"
        />
      </div>

      <div>
        <Label htmlFor="section-content">Content</Label>
        <Textarea
          id="section-content"
          value={formData.content}
          onChange={(e) => setFormData({ ...formData, content: e.target.value })}
          placeholder="Enter section content"
          className="mt-2"
          rows={4}
          data-testid="textarea-section-content"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="section-image">Image URL</Label>
          <Input
            id="section-image"
            value={formData.imageUrl}
            onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
            placeholder="https://example.com/image.jpg"
            className="mt-2"
            data-testid="input-section-image"
          />
        </div>
        <div>
          <Label htmlFor="section-video">Video URL</Label>
          <Input
            id="section-video"
            value={formData.videoUrl}
            onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
            placeholder="https://example.com/video.mp4"
            className="mt-2"
            data-testid="input-section-video"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="button-text">Button Text</Label>
          <Input
            id="button-text"
            value={formData.buttonText}
            onChange={(e) => setFormData({ ...formData, buttonText: e.target.value })}
            placeholder="Shop Now"
            className="mt-2"
            data-testid="input-button-text"
          />
        </div>
        <div>
          <Label htmlFor="button-link">Button Link</Label>
          <Input
            id="button-link"
            value={formData.buttonLink}
            onChange={(e) => setFormData({ ...formData, buttonLink: e.target.value })}
            placeholder="/collections"
            className="mt-2"
            data-testid="input-button-link"
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <Label htmlFor="alignment">Alignment</Label>
          <Select 
            value={formData.settings.alignment} 
            onValueChange={(value: 'left' | 'center' | 'right') => 
              setFormData({ 
                ...formData, 
                settings: { ...formData.settings, alignment: value } 
              })
            }
          >
            <SelectTrigger className="mt-2" data-testid="select-alignment">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="left">Left</SelectItem>
              <SelectItem value="center">Center</SelectItem>
              <SelectItem value="right">Right</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="size">Size</Label>
          <Select 
            value={formData.settings.size} 
            onValueChange={(value: 'small' | 'medium' | 'large') => 
              setFormData({ 
                ...formData, 
                settings: { ...formData.settings, size: value } 
              })
            }
          >
            <SelectTrigger className="mt-2" data-testid="select-size">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="small">Small</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="large">Large</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Device Visibility</Label>
          <div className="flex items-center space-x-4 mt-2">
            <div className="flex items-center space-x-2">
              <Switch
                checked={formData.settings.showOnDesktop}
                onCheckedChange={(checked) => 
                  setFormData({ 
                    ...formData, 
                    settings: { ...formData.settings, showOnDesktop: checked } 
                  })
                }
                data-testid="switch-desktop"
              />
              <Monitor className="h-4 w-4" />
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                checked={formData.settings.showOnTablet}
                onCheckedChange={(checked) => 
                  setFormData({ 
                    ...formData, 
                    settings: { ...formData.settings, showOnTablet: checked } 
                  })
                }
                data-testid="switch-tablet"
              />
              <Tablet className="h-4 w-4" />
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                checked={formData.settings.showOnMobile}
                onCheckedChange={(checked) => 
                  setFormData({ 
                    ...formData, 
                    settings: { ...formData.settings, showOnMobile: checked } 
                  })
                }
                data-testid="switch-mobile"
              />
              <Smartphone className="h-4 w-4" />
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center space-x-2">
        <Switch
          checked={formData.isVisible}
          onCheckedChange={(checked) => setFormData({ ...formData, isVisible: checked })}
          data-testid="switch-is-visible"
        />
        <Label>Visible on website</Label>
      </div>

      <div className="flex justify-end">
        <Button 
          onClick={() => {
            const data: Partial<ContentSection> = {
              ...formData,
              order: existingSectionsCount + 1,
            };
            onSave(data);
          }}
          disabled={!formData.title || !formData.type}
          data-testid="button-save-section"
        >
          <Save className="mr-2 h-4 w-4" />
          Create Section
        </Button>
      </div>
    </div>
  );
}

// Content Section Edit Modal Component
function ContentSectionEditModal({ 
  section, 
  onSave
}: { 
  section: ContentSection; 
  onSave: (updates: Partial<ContentSection>) => void;
}) {
  const [formData, setFormData] = useState({
    title: section.title,
    subtitle: section.subtitle || '',
    content: section.content || '',
    imageUrl: section.imageUrl || '',
    videoUrl: section.videoUrl || '',
    buttonText: section.buttonText || '',
    buttonLink: section.buttonLink || '',
    backgroundColor: section.backgroundColor || '#ffffff',
    textColor: section.textColor || '#000000',
    isVisible: section.isVisible,
    settings: {
      alignment: section.settings.alignment || 'center',
      size: section.settings.size || 'medium',
      showOnMobile: section.settings.showOnMobile ?? true,
      showOnTablet: section.settings.showOnTablet ?? true,
      showOnDesktop: section.settings.showOnDesktop ?? true,
      autoplay: section.settings.autoplay ?? false,
      loop: section.settings.loop ?? false,
      overlayOpacity: section.settings.overlayOpacity ?? 0.3,
    },
  });

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="edit-title">Title *</Label>
          <Input
            id="edit-title"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="mt-2"
            data-testid="edit-input-title"
          />
        </div>
        <div>
          <Label htmlFor="edit-subtitle">Subtitle</Label>
          <Input
            id="edit-subtitle"
            value={formData.subtitle}
            onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
            className="mt-2"
            data-testid="edit-input-subtitle"
          />
        </div>
      </div>

      <div>
        <Label htmlFor="edit-content">Content</Label>
        <Textarea
          id="edit-content"
          value={formData.content}
          onChange={(e) => setFormData({ ...formData, content: e.target.value })}
          className="mt-2"
          rows={4}
          data-testid="edit-textarea-content"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="edit-image">Image URL</Label>
          <Input
            id="edit-image"
            value={formData.imageUrl}
            onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
            className="mt-2"
            data-testid="edit-input-image"
          />
        </div>
        <div>
          <Label htmlFor="edit-video">Video URL</Label>
          <Input
            id="edit-video"
            value={formData.videoUrl}
            onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
            className="mt-2"
            data-testid="edit-input-video"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="edit-button-text">Button Text</Label>
          <Input
            id="edit-button-text"
            value={formData.buttonText}
            onChange={(e) => setFormData({ ...formData, buttonText: e.target.value })}
            className="mt-2"
            data-testid="edit-input-button-text"
          />
        </div>
        <div>
          <Label htmlFor="edit-button-link">Button Link</Label>
          <Input
            id="edit-button-link"
            value={formData.buttonLink}
            onChange={(e) => setFormData({ ...formData, buttonLink: e.target.value })}
            className="mt-2"
            data-testid="edit-input-button-link"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="edit-bg-color">Background Color</Label>
          <Input
            id="edit-bg-color"
            type="color"
            value={formData.backgroundColor}
            onChange={(e) => setFormData({ ...formData, backgroundColor: e.target.value })}
            className="mt-2 h-12"
            data-testid="edit-input-bg-color"
          />
        </div>
        <div>
          <Label htmlFor="edit-text-color">Text Color</Label>
          <Input
            id="edit-text-color"
            type="color"
            value={formData.textColor}
            onChange={(e) => setFormData({ ...formData, textColor: e.target.value })}
            className="mt-2 h-12"
            data-testid="edit-input-text-color"
          />
        </div>
      </div>

      <div className="flex items-center space-x-2">
        <Switch
          checked={formData.isVisible}
          onCheckedChange={(checked) => setFormData({ ...formData, isVisible: checked })}
          data-testid="edit-switch-is-visible"
        />
        <Label>Visible on website</Label>
      </div>

      <div className="flex justify-end">
        <Button 
          onClick={() => onSave(formData)}
          data-testid="button-update-section"
        >
          <Save className="mr-2 h-4 w-4" />
          Update Section
        </Button>
      </div>
    </div>
  );
}