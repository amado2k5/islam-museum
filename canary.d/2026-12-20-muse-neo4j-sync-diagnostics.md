### Fixed
- Neo4j sync now checks the database is reachable before compiling the graph, retries brief network failures for about a minute, and reports the environment and network cause instead of presuming the instance was paused.
