import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { documentAPI } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import StatCard from '@/components/shared/StatCard';
import StatusBadge from '@/components/shared/StatusBadge';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import EmptyState from '@/components/shared/EmptyState';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { FileText, Clock, CheckCircle, XCircle, Upload } from 'lucide-react';
import { format } from 'date-fns';
import { Link } from 'react-router-dom';

const UserDashboard: React.FC = () => {
  const { user } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ['user-documents'],
    queryFn: documentAPI.getAll,
  });

  const documents = data?.documents || [];

  const pendingCount = documents.filter((d: any) => d.status === 'pending').length;
  const approvedCount = documents.filter((d: any) => d.status === 'approved').length;
  const rejectedCount = documents.filter((d: any) => d.status === 'rejected').length;

  const recentDocuments = [...documents]
    .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner text="Loading dashboard..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Welcome, {user?.name}</h2>
        <p className="text-muted-foreground">Manage your document submissions</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Documents"
          value={documents.length}
          icon={FileText}
        />
        <StatCard
          title="Pending Review"
          value={pendingCount}
          icon={Clock}
          className="border-l-4 border-l-status-pending"
        />
        <StatCard
          title="Approved"
          value={approvedCount}
          icon={CheckCircle}
          className="border-l-4 border-l-status-approved"
        />
        <StatCard
          title="Rejected"
          value={rejectedCount}
          icon={XCircle}
          className="border-l-4 border-l-status-rejected"
        />
      </div>

      {/* Quick Action */}
      <Card>
        <CardContent className="py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="font-semibold">Submit a New Document</h3>
              <p className="text-sm text-muted-foreground">
                Upload documents for review and approval
              </p>
            </div>
            <Button asChild>
              <Link to="/user/upload">
                <Upload className="h-4 w-4 mr-2" />
                Upload Document
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Recent Documents */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Recent Submissions</CardTitle>
          <Button variant="outline" size="sm" asChild>
            <Link to="/user/documents">View All</Link>
          </Button>
        </CardHeader>
        <CardContent>
          {recentDocuments.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="No documents yet"
              description="Upload your first document to get started."
              action={
                <Button asChild>
                  <Link to="/user/upload">
                    <Upload className="h-4 w-4 mr-2" />
                    Upload Document
                  </Link>
                </Button>
              }
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentDocuments.map((doc: any) => (
                  <TableRow key={doc._id}>
                    <TableCell className="font-medium">{doc.title}</TableCell>
                    <TableCell className="capitalize">{doc.documentType || '-'}</TableCell>
                    <TableCell>
                      <StatusBadge status={doc.status} />
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {format(new Date(doc.createdAt), 'MMM d, yyyy')}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default UserDashboard;
