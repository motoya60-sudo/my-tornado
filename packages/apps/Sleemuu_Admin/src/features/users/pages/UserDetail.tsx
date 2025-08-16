import { useParams } from 'react-router';

export default function UserDetail() {
  const { userId } = useParams<{ userId: string }>();

  return (
    <div>
      <h1>User Detail</h1>
      <p>User ID: {userId}</p>
    </div>
  );
}
