"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import {
    ArrowLeft,
    Save,
    Loader2,
    FileText,
    Video,
    Upload,
    X,
    Check,
    Eye,
    Edit3,
    CloudUpload,
} from "lucide-react";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { instructorApi } from "@/lib/api/instructor";
import type { LessonContentVersion } from "@/lib/api/instructor";
import { toast } from "@/lib/toast";

type ContentType = "TEXT" | "VIDEO" | "FILE";

export default function LessonContentPage() {
    const params = useParams();
    const router = useRouter();
    const courseId = params.courseId as string;
    const lessonId = params.lessonId as string;

    const [contents, setContents] = useState<LessonContentVersion[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploadingFile, setUploadingFile] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [isDragging, setIsDragging] = useState(false);
    const [activeTab, setActiveTab] = useState<"edit" | "preview">("edit");

    // Content form state
    const [contentType, setContentType] = useState<ContentType>("TEXT");
    const [textContent, setTextContent] = useState("");
    const [videoUrl, setVideoUrl] = useState("");
    const [videoTitle, setVideoTitle] = useState("");
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [fileUrl, setFileUrl] = useState("");

    useEffect(() => {
        fetchLessonData();
    }, [lessonId]);

    const fetchLessonData = async () => {
        try {
            const contentsRes = await instructorApi.getLessonContents(lessonId);
            const contentsData = (contentsRes.data as any).data || contentsRes.data.contents || [];
            setContents(contentsData);

            const publishedContent = contentsData.find((c: any) => c.isPublished);
            if (publishedContent) {
                setContentType(publishedContent.contentType);
                loadExistingContent(publishedContent);
            }
        } catch (error) {
            console.error("Failed to fetch lesson data:", error);
            toast.error("Failed to load lesson");
        } finally {
            setLoading(false);
        }
    };

    const loadExistingContent = (content: LessonContentVersion) => {
        if (content.contentType === "TEXT") {
            setTextContent(content.contentData.html as string || "");
        } else if (content.contentType === "VIDEO") {
            setVideoUrl(content.contentData.url as string || "");
            setVideoTitle(content.contentData.title as string || "");
        } else if (content.contentType === "FILE") {
            setFileUrl(content.contentData.url as string || "");
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);

        const file = e.dataTransfer.files[0];
        if (file) {
            validateAndSetFile(file);
        }
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            validateAndSetFile(file);
        }
    };

    const validateAndSetFile = (file: File) => {
        const maxSize = 50 * 1024 * 1024;
        if (file.size > maxSize) {
            toast.error("File size must not exceed 50MB");
            return;
        }
        setSelectedFile(file);
    };

    const uploadFile = async (file: File): Promise<string> => {
        setUploadingFile(true);
        setUploadProgress(0);

        try {
            const interval = setInterval(() => {
                setUploadProgress((prev) => Math.min(prev + 10, 90));
            }, 200);

            // TODO: Replace with actual S3 upload
            await new Promise(resolve => setTimeout(resolve, 2000));

            clearInterval(interval);
            setUploadProgress(100);

            return `https://storage.example.com/files/${file.name}`;
        } catch (error) {
            throw new Error("Failed to upload file");
        } finally {
            setUploadingFile(false);
            setTimeout(() => setUploadProgress(0), 1000);
        }
    };

    const handleSaveContent = async () => {
        setSaving(true);
        try {
            let contentData: Record<string, unknown> = {};

            if (contentType === "TEXT") {
                if (!textContent.trim()) {
                    toast.error("Please enter some content");
                    setSaving(false);
                    return;
                }
                contentData = { html: textContent };
            } else if (contentType === "VIDEO") {
                if (!videoUrl.trim()) {
                    toast.error("Please enter a video URL");
                    setSaving(false);
                    return;
                }

                const embedUrl = videoUrl.includes("youtube.com") || videoUrl.includes("youtu.be")
                    ? getYouTubeEmbedUrl(videoUrl)
                    : videoUrl;

                contentData = {
                    url: videoUrl,
                    embedUrl,
                    provider: videoUrl.includes("youtube") ? "youtube" : "direct",
                    title: videoTitle || "Video Lesson",
                };
            } else if (contentType === "FILE") {
                if (selectedFile) {
                    const uploadedUrl = await uploadFile(selectedFile);
                    contentData = {
                        url: uploadedUrl,
                        name: selectedFile.name,
                        type: selectedFile.type,
                        size: selectedFile.size,
                    };
                } else if (fileUrl) {
                    contentData = {
                        url: fileUrl,
                        name: fileUrl.split("/").pop() || "file",
                    };
                } else {
                    toast.error("Please select a file or provide a URL");
                    setSaving(false);
                    return;
                }
            }

            const res = await instructorApi.createContent(lessonId, {
                contentType,
                contentData,
            });

            const newContent = (res.data as any).data || res.data;
            await instructorApi.activateContent(lessonId, newContent.id);

            toast.success("Content saved and published!");

            await fetchLessonData();

            setTextContent("");
            setVideoUrl("");
            setVideoTitle("");
            setSelectedFile(null);
            setFileUrl("");
            setActiveTab("preview");
        } catch (error: any) {
            console.error("Failed to save content:", error);
            toast.error(error.response?.data?.message || "Failed to save content");
        } finally {
            setSaving(false);
        }
    };

    const getYouTubeEmbedUrl = (url: string): string => {
        const videoIdMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&]+)/);
        if (videoIdMatch) {
            return `https://www.youtube.com/embed/${videoIdMatch[1]}`;
        }
        return url;
    };

    const handleDeleteContent = async (contentId: string) => {
        if (!confirm("Are you sure you want to delete this content version?")) return;

        try {
            await instructorApi.deleteContent(lessonId, contentId);
            toast.success("Content deleted");
            await fetchLessonData();
        } catch (error) {
            toast.error("Failed to delete content");
        }
    };

    interface VideoContentData {
        url?: string;
        title?: string;
        embedUrl?: string;
        provider?: string;
    }

    interface FileContentData {
        url?: string;
        name?: string;
        type?: string;
        size?: number;
    }

    const renderPreview = () => {
        const publishedContent = contents.find(c => c.isPublished);
        if (!publishedContent) {
            return (
                <div className="text-center py-12">
                    <Eye className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">No published content yet</p>
                </div>
            );
        }

        if (publishedContent.contentType === "TEXT") {
            return (
                <div
                    className="prose max-w-none p-6 bg-background rounded-lg border"
                    dangerouslySetInnerHTML={{ __html: publishedContent.contentData.html as string }}
                />
            );
        } else if (publishedContent.contentType === "VIDEO") {
            const data = publishedContent.contentData as VideoContentData;
            return (
                <div className="space-y-4">
                    {data.title ? <h2 className="text-2xl font-bold">{data.title}</h2> : null}
                    <div className="aspect-video rounded-lg overflow-hidden border">
                        {data.url && data.url.includes("youtube") ? (
                            <iframe
                                src={data.embedUrl}
                                className="w-full h-full"
                                allowFullScreen
                            />
                        ) : (
                            <video src={data.url} controls className="w-full h-full" />
                        )}
                    </div>
                </div>
            );
        } else if (publishedContent.contentType === "FILE") {
            const data = publishedContent.contentData as FileContentData;
            return (
                <div className="flex flex-col items-center justify-center py-12 space-y-4">
                    <FileText className="h-16 w-16 text-primary" />
                    <div className="text-center">
                        <p className="font-medium text-lg">{data.name}</p>
                        {data.type ? <p className="text-sm text-muted-foreground">{data.type}</p> : null}
                    </div>
                    <a
                        href={data.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={buttonVariants({ variant: "default" })}
                    >
                        Download File
                    </a>
                </div>
            );
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-[400px] items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Button
                    variant="ghost"
                    onClick={() => router.push(`/instructor/courses/${courseId}`)}
                >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Course
                </Button>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Lesson Content Management</CardTitle>
                    <CardDescription>
                        Create and manage content for your lesson
                    </CardDescription>
                </CardHeader>
            </Card>

            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="edit">
                        <Edit3 className="mr-2 h-4 w-4" />
                        Edit Content
                    </TabsTrigger>
                    <TabsTrigger value="preview">
                        <Eye className="mr-2 h-4 w-4" />
                        Preview
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="edit" className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Add New Content</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="space-y-2">
                                <Label>Content Type</Label>
                                <Select
                                    value={contentType}
                                    onValueChange={(value) => setContentType(value as ContentType)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="TEXT">
                                            <div className="flex items-center gap-2">
                                                <FileText className="h-4 w-4" />
                                                Text Content
                                            </div>
                                        </SelectItem>
                                        <SelectItem value="VIDEO">
                                            <div className="flex items-center gap-2">
                                                <Video className="h-4 w-4" />
                                                Video
                                            </div>
                                        </SelectItem>
                                        <SelectItem value="FILE">
                                            <div className="flex items-center gap-2">
                                                <Upload className="h-4 w-4" />
                                                File Upload
                                            </div>
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            {contentType === "TEXT" && (
                                <div className="space-y-2">
                                    <Label htmlFor="text-content">Content (HTML)</Label>
                                    <Textarea
                                        id="text-content"
                                        value={textContent}
                                        onChange={(e) => setTextContent(e.target.value)}
                                        placeholder="Enter your content here. You can use HTML tags like <h1>, <p>, <strong>, etc."
                                        rows={15}
                                        className="font-mono text-sm"
                                    />
                                    <p className="text-xs text-muted-foreground">
                                        Tip: Use HTML tags for formatting. Example: &lt;h1&gt;Title&lt;/h1&gt; &lt;p&gt;Paragraph&lt;/p&gt;
                                    </p>
                                </div>
                            )}

                            {contentType === "VIDEO" && (
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="video-url">Video URL</Label>
                                        <Input
                                            id="video-url"
                                            value={videoUrl}
                                            onChange={(e) => setVideoUrl(e.target.value)}
                                            placeholder="https://youtube.com/watch?v=... or direct video URL"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="video-title">Video Title (Optional)</Label>
                                        <Input
                                            id="video-title"
                                            value={videoTitle}
                                            onChange={(e) => setVideoTitle(e.target.value)}
                                            placeholder="e.g., Introduction to React Hooks"
                                        />
                                    </div>
                                    {videoUrl && (
                                        <div className="rounded-lg border p-4 bg-muted/50">
                                            <p className="text-sm font-medium mb-2">Preview:</p>
                                            {videoUrl.includes("youtube") ? (
                                                <div className="aspect-video rounded overflow-hidden">
                                                    <iframe
                                                        src={getYouTubeEmbedUrl(videoUrl)}
                                                        className="w-full h-full"
                                                        allowFullScreen
                                                    />
                                                </div>
                                            ) : (
                                                <video src={videoUrl} controls className="w-full rounded" />
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}

                            {contentType === "FILE" && (
                                <div className="space-y-4">
                                    <div
                                        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${isDragging ? "border-primary bg-primary/5" : "border-muted-foreground/25"
                                            }`}
                                        onDragOver={handleDragOver}
                                        onDragLeave={handleDragLeave}
                                        onDrop={handleDrop}
                                    >
                                        <CloudUpload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                                        <p className="text-sm font-medium mb-2">
                                            Drag and drop your file here, or click to browse
                                        </p>
                                        <p className="text-xs text-muted-foreground mb-4">
                                            PDF, DOC, PPT, ZIP, MP4, MOV (max 50MB)
                                        </p>
                                        <input
                                            type="file"
                                            onChange={handleFileSelect}
                                            accept=".pdf,.doc,.docx,.ppt,.pptx,.zip,.mp4,.mov"
                                            className="hidden"
                                            id="file-upload"
                                        />
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() => document.getElementById("file-upload")?.click()}
                                        >
                                            Browse Files
                                        </Button>
                                    </div>

                                    {uploadingFile && (
                                        <div className="space-y-2">
                                            <div className="flex items-center justify-between text-sm">
                                                <span>Uploading...</span>
                                                <span>{uploadProgress}%</span>
                                            </div>
                                            <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                                                <div
                                                    className="bg-primary h-full transition-all duration-300"
                                                    style={{ width: `${uploadProgress}%` }}
                                                />
                                            </div>
                                        </div>
                                    )}

                                    {selectedFile && !uploadingFile && (
                                        <div className="flex items-center gap-3 p-4 bg-muted rounded-lg">
                                            <FileText className="h-8 w-8 text-primary" />
                                            <div className="flex-1">
                                                <p className="font-medium">{selectedFile.name}</p>
                                                <p className="text-sm text-muted-foreground">
                                                    {selectedFile.type} • {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                                                </p>
                                            </div>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => setSelectedFile(null)}
                                            >
                                                <X className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    )}

                                    <div className="relative">
                                        <div className="absolute inset-0 flex items-center">
                                            <span className="w-full border-t" />
                                        </div>
                                        <div className="relative flex justify-center text-xs uppercase">
                                            <span className="bg-background px-2 text-muted-foreground">Or</span>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="file-url">File URL</Label>
                                        <Input
                                            id="file-url"
                                            value={fileUrl}
                                            onChange={(e) => setFileUrl(e.target.value)}
                                            placeholder="https://your-storage.com/file.pdf"
                                            disabled={selectedFile !== null}
                                        />
                                    </div>
                                </div>
                            )}

                            <Button
                                onClick={handleSaveContent}
                                disabled={saving || uploadingFile}
                                className="w-full"
                            >
                                {saving || uploadingFile ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        {uploadingFile ? "Uploading..." : "Saving..."}
                                    </>
                                ) : (
                                    <>
                                        <Save className="mr-2 h-4 w-4" />
                                        Save & Publish Content
                                    </>
                                )}
                            </Button>
                        </CardContent>
                    </Card>

                    {contents.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Content Versions</CardTitle>
                                <CardDescription>Manage existing content versions</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {contents.map((content) => (
                                    <div
                                        key={content.id}
                                        className="flex items-center justify-between p-3 border rounded-lg"
                                    >
                                        <div className="flex items-center gap-3">
                                            {content.contentType === "TEXT" && <FileText className="h-5 w-5" />}
                                            {content.contentType === "VIDEO" && <Video className="h-5 w-5" />}
                                            {content.contentType === "FILE" && <Upload className="h-5 w-5" />}
                                            <div>
                                                <p className="font-medium">
                                                    {content.contentType} Content - v{content.version}
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    {new Date(content.createdAt).toLocaleDateString()}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {content.isPublished ? (
                                                <Badge className="bg-green-500">Published</Badge>
                                            ) : (
                                                <Badge variant="secondary">Draft</Badge>
                                            )}
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => handleDeleteContent(content.id)}
                                            >
                                                <X className="h-4 w-4 text-destructive" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    )}
                </TabsContent>

                <TabsContent value="preview">
                    <Card>
                        <CardHeader>
                            <CardTitle>Student Preview</CardTitle>
                            <CardDescription>
                                This is how students will see your lesson content
                            </CardDescription>
                        </CardHeader>
                        <CardContent>{renderPreview()}</CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
