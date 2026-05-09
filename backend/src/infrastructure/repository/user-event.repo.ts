import { Injectable } from "@nestjs/common";
import { DataSource, Repository } from "typeorm";
import { UserEventEntity } from "src/domain/user/user-event.entity";
import { UserEventEnum } from "src/domain/user/user-event.enum";

@Injectable()
export class UserEventRepository extends Repository<UserEventEntity> {
    constructor(private readonly dataSource: DataSource) {
        super(UserEventEntity, dataSource.createEntityManager());
    }

    async saveEvent(aggregateId: string, type: string, data: any) {
        const event = this.create({ aggregateId, type, data, });
        return await this.save(event);
    }

    async getEventsByAggregateId(aggregateId: string) {
        return await this.findOne({ where: { aggregateId }, });
    }

    async findByEmail(email: string) {
        return await this.find({ where: { type: UserEventEnum.USER_REGISTERED, data: { email } } });
    }
}
