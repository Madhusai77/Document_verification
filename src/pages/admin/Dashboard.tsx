import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminAPI, documentAPI } from '@/services/api';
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
import { FileText, Users, Clock, CheckCircle, XCircle, Activity } from 'lucide-react';
import { format } from 'date-fns';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

const AdminDashboard: React.FC = () => {
  const { data: usersData, isLoading: usersLoading } = useQuery({
    queryKey: ['admin-users'],
    queryFn: adminAPI.getUsers,
  });

  const { data: documentsData, isLoading: documentsLoading } = useQuery({
    queryKey: ['admin-documents'],
    queryFn: documentAPI.getAll,
  });

  const users = usersData?.users || [];
  const documents = documentsData?.documents || [];

  const pendingCount = documents.filter((d: any) => d.status === 'pending').length;
  const approvedCount = documents.filter((d: any) => d.status === 'approved').length;
  const rejectedCount = documents.filter((d: any) => d.status === 'rejected').length;

  const recentDocuments = [...documents]
    .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  if (usersLoading || documentsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner text="Loading dashboard..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Admin Dashboard</h2>
        <p className="text-muted-foreground">Overview of document approval system</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Documents"
          value={documents.length}
          icon={FileText}
        />
        <StatCard
          title="Pending Approvals"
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
          title="Total Users"
          value={users.length}
          icon={Users}
        />
      </div>

      {/* Recent Documents */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Recent Document Submissions</CardTitle>
          <Button variant="outline" size="sm" asChild>
            <Link to="/admin/documents">View All</Link>
          </Button>
        </CardHeader>
        <CardContent>
          {recentDocuments.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="No documents yet"
              description="Documents will appear here once users start uploading."
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Uploaded By</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentDocuments.map((doc: any) => (
                  <TableRow key={doc._id}>
                    <TableCell className="font-medium">{doc.title}</TableCell>
                    <TableCell>{doc.name || 'Unknown'}</TableCell>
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

      {/* Quick Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Document Status Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Pending</span>
                <div className="flex items-center gap-2">
                  <div className="w-32 h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-status-pending"
                      style={{ width: `${documents.length ? (pendingCount / documents.length) * 100 : 0}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium w-8">{pendingCount}</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Approved</span>
                <div className="flex items-center gap-2">
                  <div className="w-32 h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-status-approved"
                      style={{ width: `${documents.length ? (approvedCount / documents.length) * 100 : 0}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium w-8">{approvedCount}</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Rejected</span>
                <div className="flex items-center gap-2">
                  <div className="w-32 h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-status-rejected"
                      style={{ width: `${documents.length ? (rejectedCount / documents.length) * 100 : 0}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium w-8">{rejectedCount}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Users className="h-5 w-5" />
              Users by Role
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {['letters', 'contracts', 'department'].map((role) => {
                const count = users.filter((u: any) => u.role === role).length;
                return (
                  <div key={role} className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground capitalize">{role}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-32 h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary"
                          style={{ width: `${users.length ? (count / users.length) * 100 : 0}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium w-8">{count}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;
