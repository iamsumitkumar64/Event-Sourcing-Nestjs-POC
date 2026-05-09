import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity('user_event')
export class UserEventEntity {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column({ type: "uuid" })
    aggregateId: string;

    @Column()
    type: string;

    @Column({ type: "jsonb" })
    data: any;

    @CreateDateColumn()
    timestamp: Date;
}
