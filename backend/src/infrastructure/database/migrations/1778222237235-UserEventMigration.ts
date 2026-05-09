import { MigrationInterface, QueryRunner, Table } from "typeorm";

export class UserEventMigration1778222237235 implements MigrationInterface {
    name = "UserEventMigration1778222237235";

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(new Table({
            name: "user_events",
            columns: [
                { name: "id", type: "uuid", default: "uuid_generate_v4()", isPrimary: true },
                { name: "aggregateId", type: "uuid", isNullable: false },
                { name: "type", type: "varchar", isNullable: false },
                { name: "data", type: "jsonb", isNullable: false },
                { name: "timestamp", type: "timestamp", default: "CURRENT_TIMESTAMP", isNullable: false },
            ],
        }), true);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable("user_events", true);
    }
}