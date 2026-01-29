import React, { useState, useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { documentAPI } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';
import {
  Upload,
  FileText,
  X,
  Loader2,
  AlertCircle,
  Mic,
  FileUp,
  Check,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import VoiceRecorder from '@/components/shared/VoiceRecorder';

const DOCUMENT_TYPES = [
  { value: 'letter', label: 'Letter' },
  { value: 'contract', label: 'Contract' },
  { value: 'department', label: 'Department' },
];

const ALLOWED_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

const UploadDocument: React.FC = () => {
  const [title, setTitle] = useState('');
  const [documentType, setDocumentType] = useState('');
  const [uploaderNote, setUploaderNote] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [voiceBlob, setVoiceBlob] = useState<Blob | null>(null);
  const [uploadType, setUploadType] = useState<'file' | 'voice'>('file');
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const uploadMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      return documentAPI.upload(formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-documents'] });
      toast({
        title: 'Submission Successful',
        description: `Your ${uploadType === 'file' ? 'document' : 'voice note'} has been submitted.`,
      });
      navigate('/user/documents');
    },
    onError: (error: any) => {
      toast({
        title: 'Upload Failed',
        description: error.response?.data?.message || 'Failed to upload content.',
        variant: 'destructive',
      });
    },
  });

  const validateFile = (file: File): boolean => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Please upload a PDF or Word document (.pdf, .doc, .docx)');
      return false;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('File size must be less than 10MB');
      return false;
    }
    setError('');
    return true;
  };

  const handleFileSelect = (selectedFile: File) => {
    if (validateFile(selectedFile)) {
      setFile(selectedFile);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelect(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      setError('Please enter a title');
      return;
    }
    if (!documentType) {
      setError('Please select a type');
      return;
    }

    if (uploadType === 'file' && !file) {
      setError('Please select a file to upload');
      return;
    }

    if (uploadType === 'voice' && !voiceBlob) {
      setError('Please record a voice note');
      return;
    }

    const formData = new FormData();

    if (uploadType === 'file' && file) {
      formData.append('file', file);
    } else if (uploadType === 'voice' && voiceBlob) {
      const audioFile = new File([voiceBlob], `voice-note-${Date.now()}.webm`, { type: 'audio/webm' });
      formData.append('file', audioFile);
    }

    formData.append('title', title.trim());
    formData.append('documentType', documentType);
    if (uploaderNote.trim()) {
      formData.append('uploaderNote', uploaderNote.trim());
    }

    try {
      const response = await uploadMutation.mutateAsync(formData);

      // If we uploaded a file AND have a voice note (attachment mode), upload the voice note now
      if (uploadType === 'file' && voiceBlob && response.document?._id) {
        const audioFormData = new FormData();
        const audioFile = new File([voiceBlob], `attachment-${Date.now()}.webm`, { type: 'audio/webm' });
        audioFormData.append('file', audioFile);
        audioFormData.append('documentId', response.document._id);

        await documentAPI.upload(audioFormData);
      }
    } catch (err) {
      console.error('Upload sequence failed', err);
    }
  };

  const removeFile = () => {
    setFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Submit Content</h2>
          <p className="text-muted-foreground">Upload a document or record a voice note</p>
        </div>
      </div>

      <Card className="border-t-4 border-t-primary shadow-lg">
        <CardHeader>
          <CardTitle>Details & Content</CardTitle>
          <CardDescription>
            Provide the necessary details and your content below
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <Alert variant="destructive" className="bg-destructive/10 border-destructive/20 text-destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Marketing Request Q1"
                  disabled={uploadMutation.isPending}
                  className="bg-muted/30"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="type">Type *</Label>
                <Select
                  value={documentType}
                  onValueChange={setDocumentType}
                  disabled={uploadMutation.isPending}
                >
                  <SelectTrigger className="bg-muted/30">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {DOCUMENT_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-3">
              <Label>Method *</Label>
              <Tabs defaultValue="file" className="w-full" onValueChange={(v) => setUploadType(v as any)}>
                <TabsList className="grid w-full grid-cols-2 h-12 bg-muted/50 p-1">
                  <TabsTrigger value="file" className="rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">
                    <FileUp className="h-4 w-4 mr-2" />
                    File Upload
                  </TabsTrigger>
                  <TabsTrigger value="voice" className="rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">
                    <Mic className="h-4 w-4 mr-2" />
                    Voice Note
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="file" className="pt-4 mt-0">
                  <div
                    className={cn(
                      'border-2 border-dashed rounded-2xl p-10 text-center transition-all cursor-pointer bg-muted/10',
                      dragActive
                        ? 'border-primary bg-primary/5 ring-4 ring-primary/10'
                        : 'border-border hover:border-primary/50 hover:bg-muted/20',
                      uploadMutation.isPending && 'opacity-50 cursor-not-allowed'
                    )}
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                    onClick={() => !uploadMutation.isPending && fileInputRef.current?.click()}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={handleFileInput}
                      className="hidden"
                      disabled={uploadMutation.isPending}
                    />

                    {file ? (
                      <div className="flex items-center justify-center gap-4 bg-background p-4 rounded-xl shadow-sm border border-border">
                        <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                          <FileText className="h-6 w-6 text-primary" />
                        </div>
                        <div className="text-left flex-1 min-w-0">
                          <p className="font-bold truncate text-sm">{file.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {(file.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 rounded-full hover:bg-destructive/10 hover:text-destructive"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeFile();
                          }}
                          disabled={uploadMutation.isPending}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto transition-transform group-hover:scale-110">
                          <Upload className="h-7 w-7 text-primary" />
                        </div>
                        <div>
                          <p className="font-semibold text-foreground">
                            Click to upload or drag and drop
                          </p>
                          <p className="text-sm text-muted-foreground mt-1">
                            PDF, DOC, DOCX up to 10MB
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="voice" className="pt-4 mt-0">
                  <VoiceRecorder
                    onRecordingComplete={(blob) => {
                      setVoiceBlob(blob);
                      setError('');
                    }}
                    onReset={() => setVoiceBlob(null)}
                  />
                </TabsContent>
              </Tabs>
            </div>

            {uploadType === 'file' && (
              <div className="space-y-4 pt-4 border-t border-border/50">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                  <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Voice Note Attachment (Optional)</Label>
                </div>
                <VoiceRecorder
                  onRecordingComplete={(blob) => setVoiceBlob(blob)}
                  onReset={() => setVoiceBlob(null)}
                  className="py-6 px-8 border-primary/20 bg-primary/5 rounded-2xl"
                />
                <p className="text-[10px] text-muted-foreground italic px-2">
                  * You can record a voice message to explain this document to the reviewer.
                </p>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="note">Message (Optional)</Label>
              <Textarea
                id="note"
                value={uploaderNote}
                onChange={(e) => setUploaderNote(e.target.value)}
                placeholder="Add any context or special instructions..."
                rows={3}
                disabled={uploadMutation.isPending}
                className="bg-muted/30 resize-none rounded-xl"
              />
            </div>

            <div className="flex gap-4 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/user/documents')}
                disabled={uploadMutation.isPending}
                className="rounded-xl px-8"
              >
                Cancel
              </Button>
              <Button type="submit" disabled={uploadMutation.isPending} className="flex-1 rounded-xl shadow-lg shadow-primary/20 h-11">
                {uploadMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Check className="h-4 w-4 mr-2" />
                    Submit for Approval
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default UploadDocument;

