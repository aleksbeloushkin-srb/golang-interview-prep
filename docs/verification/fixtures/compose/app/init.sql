-- Runs once, while the data directory is empty: the server already accepts connections, but only through its socket.
CREATE ROLE report LOGIN PASSWORD 'report';
SELECT pg_sleep(4);
GRANT CONNECT ON DATABASE notes TO report;
