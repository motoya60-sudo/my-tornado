import { Link, useParams } from 'react-router';

export default function TeamDetail() {
  const { teamId } = useParams<{ teamId: string }>();

  const users = [
    {
      userId: 1,
      name: 'Tom'
    }
  ]

  return (
    <div>
      <h1>Team Detail</h1>
      <p>Team ID: {teamId}</p>

      {users.map(({ userId, name }) => 
        <div key={userId}>
          <Link to={`/dashboard/users/${userId}`}>{name}</Link>
        </div>
      )}
    </div>
  );
}
