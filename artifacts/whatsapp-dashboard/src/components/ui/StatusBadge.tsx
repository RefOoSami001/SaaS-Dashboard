import { Badge } from "./Badge";

export function SessionStatusBadge({ status }: { status: string }) {
  switch (status) {
    case 'connected':
      return <Badge variant="success">Connected</Badge>;
    case 'qr_pending':
      return <Badge variant="warning">QR Pending</Badge>;
    case 'connecting':
      return <Badge variant="warning">Connecting</Badge>;
    case 'error':
      return <Badge variant="destructive">Error</Badge>;
    case 'disconnected':
    default:
      return <Badge variant="outline">Disconnected</Badge>;
  }
}
