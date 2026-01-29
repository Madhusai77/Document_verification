import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { documentAPI, adminAPI, API_BASE_URL } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import EmptyState from '@/components/shared/EmptyState';
import StatusBadge from '@/components/shared/StatusBadge';
import RoleBadge from '@/components/shared/RoleBadge';
import {
  Search,
  FileText,
  Download,
  Eye,
  CheckCircle,
  XCircle,
  Loader2,
  Mic,
} from 'lucide-react';
import { format } from 'date-fns';

interface Document {
  _id: string;
  title: string;
  documentType: string;
  status: 'pending' | 'approved' | 'rejected';
  fileName: string;
  filePath?: string;
  uploaderRole: string;
  name: string;
  email: string;
  uploaderNote?: string;
  adminNote?: string;
  createdAt: string;
  voiceNotes?: {
    _id: string;
    filePath: string;
    duration?: number;
    createdAt: string;
  }[];
}

const DocumentsManagement: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isApproveOpen, setIsApproveOpen] = useState(false);
  const [isRejectOpen, setIsRejectOpen] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<Document | null>(null);
  const [adminNote, setAdminNote] = useState('');

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-documents'],
    queryFn: documentAPI.getAll,
  });

  const approveMutation = useMutation({
    mutationFn: (data: { documentId: string; action: 'approved' | 'rejected'; adminNote?: string }) =>
      adminAPI.approveRejectDocument(data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['admin-documents'] });
      setIsApproveOpen(false);
      setIsRejectOpen(false);
      setSelectedDoc(null);
      setAdminNote('');
      toast({
        title: variables.action === 'approved' ? 'Document Approved' : 'Document Rejected',
        description: `The document has been ${variables.action}.`,
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to update document status.',
        variant: 'destructive',
      });
    },
  });

  const handleView = (doc: Document) => {
    setSelectedDoc(doc);
    setIsViewOpen(true);
  };

  const handleApprove = (doc: Document) => {
    setSelectedDoc(doc);
    setAdminNote('');
    setIsApproveOpen(true);
  };

  const handleReject = (doc: Document) => {
    setSelectedDoc(doc);
    setAdminNote('');
    setIsRejectOpen(true);
  };

  const confirmApprove = () => {
    if (selectedDoc) {
      approveMutation.mutate({
        documentId: selectedDoc._id,
        action: 'approved',
        adminNote: adminNote || undefined,
      });
    }
  };

  const confirmReject = () => {
    if (selectedDoc) {
      approveMutation.mutate({
        documentId: selectedDoc._id,
        action: 'rejected',
        adminNote: adminNote || undefined,
      });
    }
  };

  const handleDownload = (doc: Document) => {
    const path = (doc.filePath || doc.fileName).replace(/\\/g, '/');
    const downloadUrl = `${API_BASE_URL}/document/download?path=${encodeURIComponent(path)}`;
    window.open(downloadUrl, '_blank');
  };

  const documents: Document[] = data?.documents || [];
  const documentTypes = [...new Set(documents.map((d) => d.documentType).filter(Boolean))];

  const filteredDocuments = documents.filter((doc) => {
    const matchesSearch =
      doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || doc.status === statusFilter;
    const matchesType = typeFilter === 'all' || doc.documentType === typeFilter;
    const matchesRole = roleFilter === 'all' || doc.uploaderRole === roleFilter;
    return matchesSearch && matchesStatus && matchesType && matchesRole;
  });

  const isVoiceNote = (doc: Document) => {
    return doc.fileName?.endsWith('.webm') || doc.filePath?.endsWith('.webm');
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner text="Loading documents..." />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Documents Management</h2>
        <p className="text-muted-foreground">Review and approve submitted documents</p>
      </div>

      {/* Filters */}
      <Card className="border-none shadow-sm bg-muted/20">
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="relative sm:col-span-2 lg:col-span-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-background"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="bg-background">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="bg-background">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {documentTypes.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="bg-background">
                <SelectValue placeholder="Role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                <SelectItem value="letters">Letters</SelectItem>
                <SelectItem value="contracts">Contracts</SelectItem>
                <SelectItem value="department">Department</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('all');
                setTypeFilter('all');
                setRoleFilter('all');
              }}
              className="bg-background"
            >
              Clear Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Documents Table */}
      <Card className="shadow-lg border-none">
        <CardContent className="pt-6">
          {filteredDocuments.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="No documents found"
              description={
                searchTerm || statusFilter !== 'all' || typeFilter !== 'all' || roleFilter !== 'all'
                  ? 'Try adjusting your search or filters.'
                  : 'Documents will appear here once users start uploading.'
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="w-[300px]">Title</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Uploaded By</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDocuments.map((doc) => (
                    <TableRow key={doc._id} className="group transition-colors">
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-3">
                          <div className={cn(
                            "h-10 w-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm",
                            isVoiceNote(doc) ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                          )}>
                            {isVoiceNote(doc) ? <Mic className="h-5 w-5" /> : <FileText className="h-5 w-5" />}
                          </div>
                          <span className="truncate">{doc.title}</span>
                        </div>
                      </TableCell>
                      <TableCell className="capitalize">
                        <span className="px-2.5 py-1 rounded-full bg-muted text-muted-foreground text-[11px] font-bold uppercase tracking-wider">
                          {doc.documentType || '-'}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-semibold text-sm">{doc.name}</span>
                          <span className="text-xs text-muted-foreground">{doc.email}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <RoleBadge role={doc.uploaderRole as any} className="scale-90" />
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={doc.status} />
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        {format(new Date(doc.createdAt), 'MMM d, yyyy')}
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            variant="secondary"
                            size="icon"
                            className="h-9 w-9 rounded-lg"
                            onClick={() => handleView(doc)}
                            title="View Details"
                          >
                            <Eye className="h-4 w-4 text-primary" />
                          </Button>
                          <Button
                            variant="secondary"
                            size="icon"
                            className="h-9 w-9 rounded-lg"
                            onClick={() => handleDownload(doc)}
                            title="Download"
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                          {doc.status === 'pending' && (
                            <>
                              <Button
                                variant="secondary"
                                size="icon"
                                className="h-9 w-9 rounded-lg text-status-approved hover:bg-status-approved/10"
                                onClick={() => handleApprove(doc)}
                                title="Approve"
                              >
                                <CheckCircle className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="secondary"
                                size="icon"
                                className="h-9 w-9 rounded-lg text-status-rejected hover:bg-status-rejected/10"
                                onClick={() => handleReject(doc)}
                                title="Reject"
                              >
                                <XCircle className="h-4 w-4" />
                              </Button>
                            </>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Details Dialog */}
      <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
        <DialogContent className="max-w-2xl rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Submission Details</DialogTitle>
            <DialogDescription>Review the full details of this request.</DialogDescription>
          </DialogHeader>

          {selectedDoc && (
            <div className="space-y-6 pt-2">
              <div className="grid grid-cols-2 gap-6 bg-muted/30 p-5 rounded-2xl border border-border/50">
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Title</Label>
                  <p className="font-bold text-lg">{selectedDoc.title}</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Category</Label>
                  <p className="font-semibold capitalize text-primary bg-primary/10 px-2 py-0.5 rounded w-fit">{selectedDoc.documentType || '-'}</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Status</Label>
                  <div className="flex mt-0.5"><StatusBadge status={selectedDoc.status} /></div>
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Submission Date</Label>
                  <p className="font-medium text-sm">{format(new Date(selectedDoc.createdAt), 'MMMM do, yyyy')}</p>
                  <p className="text-[10px] text-muted-foreground">{format(new Date(selectedDoc.createdAt), 'h:mm a')}</p>
                </div>
              </div>

              {isVoiceNote(selectedDoc) ? (
                <div className="p-5 bg-primary/5 rounded-2xl border border-primary/20 space-y-3">
                  <div className="flex items-center gap-2">
                    <Mic className="h-4 w-4 text-primary" />
                    <Label className="text-primary font-bold text-xs uppercase tracking-widest">
                      Voice Note Player
                    </Label>
                  </div>
                  <audio
                    controls
                    className="w-full h-10 accent-primary"
                    src={`${API_BASE_URL}/document/download?path=${encodeURIComponent((selectedDoc.filePath || selectedDoc.fileName).replace(/\\/g, '/'))}`}
                  />
                  <p className="text-[10px] text-muted-foreground italic text-center">Standard audio playback is available for review.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold flex items-center gap-2">
                      <FileText className="h-4 w-4" /> Document Preview
                    </Label>
                  </div>
                  <div className="rounded-2xl border border-border overflow-hidden bg-muted/20 h-[300px] relative group">
                    <iframe
                      src={`${API_BASE_URL}/document/download?path=${encodeURIComponent((selectedDoc.filePath || selectedDoc.fileName).replace(/\\/g, '/'))}#toolbar=0`}
                      className="w-full h-full"
                      title="Document Preview"
                    />
                    <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/20 to-transparent flex justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button size="sm" variant="secondary" onClick={() => handleDownload(selectedDoc)} className="rounded-full shadow-lg">
                        <Download className="h-4 w-4 mr-2" /> Open Full View
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground font-semibold">Submitted By</Label>
                    <p className="font-bold text-sm">{selectedDoc.name}</p>
                    <RoleBadge role={selectedDoc.uploaderRole as any} className="scale-75 origin-left" />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground font-semibold">Contact Email</Label>
                    <p className="text-sm font-medium">{selectedDoc.email}</p>
                  </div>
                </div>

                {selectedDoc.uploaderNote && (
                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground font-semibold">Uploader Message</Label>
                    <div className="p-4 bg-muted/50 rounded-xl text-sm border border-border/50 text-foreground italic shadow-inner">
                      "{selectedDoc.uploaderNote}"
                    </div>
                  </div>
                )}

                {selectedDoc.voiceNotes && (selectedDoc.voiceNotes as any[]).length > 0 && (
                  <div className="space-y-3">
                    <Label className="text-xs text-muted-foreground font-semibold flex items-center gap-2">
                      <Mic className="h-3.5 w-3.5" /> Attached Voice Notes
                    </Label>
                    <div className="space-y-2">
                      {(selectedDoc.voiceNotes as any[]).map((vn, idx) => (
                        <div key={vn._id} className="p-3 bg-primary/5 rounded-xl border border-primary/10 flex items-center gap-4">
                          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-[10px]">
                            {idx + 1}
                          </div>
                          <audio
                            controls
                            className="flex-1 h-8 accent-primary"
                            src={`${API_BASE_URL}/document/download?path=${encodeURIComponent(vn.filePath.replace(/\\/g, '/'))}`}
                          />
                          <span className="text-[10px] text-muted-foreground tabular-nums">
                            {vn.duration ? `${vn.duration}s` : format(new Date(vn.createdAt), 'HH:mm')}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-3 pt-2 justify-end">
                <Button variant="outline" className="rounded-xl px-6" onClick={() => handleDownload(selectedDoc)}>
                  <Download className="h-4 w-4 mr-2" />
                  Download File
                </Button>
                {selectedDoc.status === 'pending' && (
                  <>
                    <Button
                      variant="default"
                      className="bg-status-approved hover:bg-status-approved/90 text-white rounded-xl shadow-lg shadow-status-approved/20"
                      onClick={() => {
                        setIsViewOpen(false);
                        handleApprove(selectedDoc);
                      }}
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Approve
                    </Button>
                    <Button
                      variant="destructive"
                      className="rounded-xl shadow-lg shadow-destructive/20"
                      onClick={() => {
                        setIsViewOpen(false);
                        handleReject(selectedDoc);
                      }}
                    >
                      <XCircle className="h-4 w-4 mr-2" />
                      Reject
                    </Button>
                  </>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Approve Modal */}
      <Dialog open={isApproveOpen} onOpenChange={setIsApproveOpen}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-status-approved">Approve Submission</DialogTitle>
            <DialogDescription>
              Are you sure you want to approve "{selectedDoc?.title}"? You can add an optional response.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-2">
            <Label htmlFor="approve-note" className="text-xs font-semibold">Approval Note (Optional)</Label>
            <Textarea
              id="approve-note"
              value={adminNote}
              onChange={(e) => setAdminNote(e.target.value)}
              placeholder="e.g., Verified and cleared for processing."
              rows={3}
              className="resize-none rounded-xl bg-muted/30"
            />
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="ghost" onClick={() => setIsApproveOpen(false)} className="rounded-xl">Cancel</Button>
            <Button
              className="bg-status-approved hover:bg-status-approved/90 text-white rounded-xl shadow-lg shadow-status-approved/20"
              onClick={confirmApprove}
              disabled={approveMutation.isPending}
            >
              {approveMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Confirm Approval
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Modal */}
      <Dialog open={isRejectOpen} onOpenChange={setIsRejectOpen}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-destructive">Reject Submission</DialogTitle>
            <DialogDescription>
              Please provide a reason why "{selectedDoc?.title}" is being rejected.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-2">
            <Label htmlFor="reject-note" className="text-xs font-semibold">Rejection Reason *</Label>
            <Textarea
              id="reject-note"
              value={adminNote}
              onChange={(e) => setAdminNote(e.target.value)}
              placeholder="e.g., Missing required fields in document."
              rows={3}
              className="resize-none rounded-xl bg-muted/30"
            />
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="ghost" onClick={() => setIsRejectOpen(false)} className="rounded-xl">Cancel</Button>
            <Button
              variant="destructive"
              className="rounded-xl shadow-lg shadow-destructive/20"
              onClick={confirmReject}
              disabled={approveMutation.isPending || !adminNote.trim()}
            >
              {approveMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Confirm Rejection
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DocumentsManagement;
