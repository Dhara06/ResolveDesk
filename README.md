# ResolveDesk
Customer Support &amp; Ticket Management Platform built using MERN

## Backend integration tests

The backend integration suite uses Node's built-in test runner and an isolated
MongoDB memory server. From the repository root, run:

```sh
npm --prefix server test
```

The tests do not load the backend `.env` file or connect to MongoDB Atlas.
