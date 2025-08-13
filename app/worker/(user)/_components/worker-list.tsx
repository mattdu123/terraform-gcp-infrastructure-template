import { WorkerProfile } from '@/lib/services/userService';
import { Card, CardContent } from '@/components/ui/shadcn/card';
import {
  Avatar,
  AvatarImage,
  AvatarFallback,
} from '@/components/ui/shadcn/avatar';
import { Badge } from '@/components/ui/shadcn/badge';

export function WorkerList({
  workers,
  isFetching,
}: {
  workers: WorkerProfile[];
  isFetching: boolean;
}) {
  return (
    <div>
      {isFetching ? (
        <div>Loading...</div>
      ) : workers.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">No result</div>
      ) : (
        workers.map((worker) => <WorkerCard key={worker.id} worker={worker} />)
      )}
    </div>
  );
}

function WorkerCard({ worker }: { worker: WorkerProfile }) {
  return (
    <Card className="flex flex-col md:flex-row gap-4 p-6 mb-4 shadow-sm">
      {/* Profile Image */}
      <div className="flex-shrink-0 flex items-center justify-center">
        <Avatar className="w-14 h-14">
          <AvatarImage src={worker.profileImage} alt={worker.firstName} />
          <AvatarFallback>{worker.firstName?.charAt(0)}</AvatarFallback>
        </Avatar>
      </div>
      {/* Main Info */}
      <CardContent className="flex-1 p-0">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
          <div>
            <div className="font-semibold text-lg">
              {worker.firstName} {worker.lastName?.charAt(0)}.
            </div>
            <div className="text-gray-500 text-sm">{worker.title}</div>
            <div className="text-gray-500 text-xs flex items-center gap-1">
              {worker.city && <span>{worker.city},</span>} {worker.country}
            </div>
          </div>
          <div className="text-right">
            <div className="text-base font-semibold">
              ${worker.hourlyRate}/hr
            </div>
          </div>
        </div>
        {/* Skills */}
        <div className="flex flex-wrap gap-2 mt-2">
          {worker.skills.slice(0, 5).map((skill) => (
            <Badge key={skill} variant="secondary">
              {skill}
            </Badge>
          ))}
          {worker.skills.length > 5 && (
            <Badge variant="outline">+{worker.skills.length - 5}</Badge>
          )}
        </div>
        {/* Overview */}
        <div className="mt-2 text-sm text-gray-700 line-clamp-2">
          {worker.overview}
        </div>
        {/* Related Jobs */}
        <div className="mt-2 text-sm">
          <span className="font-semibold">
            {worker.firstName} {worker.lastName?.charAt(0)}.
          </span>{' '}
          has worked{' '}
          <a href="#" className="text-green-600 underline">
            2 jobs related to your search.
          </a>
        </div>
      </CardContent>
    </Card>
  );
}
