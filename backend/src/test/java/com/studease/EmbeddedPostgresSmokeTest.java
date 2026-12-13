package com.studease;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.sql.Connection;
import java.sql.ResultSet;
import java.sql.Statement;

import org.junit.jupiter.api.Test;

import io.zonky.test.db.postgres.embedded.EmbeddedPostgres;

class EmbeddedPostgresSmokeTest {

    @Test
    void startsRealPostgres() throws Exception {
        try (EmbeddedPostgres pg = EmbeddedPostgres.builder().setPort(0).start();
             Connection connection = pg.getPostgresDatabase().getConnection();
             Statement statement = connection.createStatement()) {
            ResultSet rs = statement.executeQuery("select version()");
            rs.next();
            assertEquals(true, rs.getString(1).startsWith("PostgreSQL"));
        }
    }
}
