//Initialization for PostgreSQL
export default {
  schema: "./src/utils/schema.jsx",
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.REACT_APP_DATABASE_URL,
  }
};