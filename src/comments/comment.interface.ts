export interface Comment {
  id: string;
  eventId: string;
  userId: string;
  username: string;
  content: string;
  parentId: string | null;
  createdAt: string;
  updatedAt: string;
}
