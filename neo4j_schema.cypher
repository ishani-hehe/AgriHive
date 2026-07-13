// Neo4j AuraDB Graph Schema Initialization
CREATE CONSTRAINT ON (n:Node) ASSERT n.id IS UNIQUE;
