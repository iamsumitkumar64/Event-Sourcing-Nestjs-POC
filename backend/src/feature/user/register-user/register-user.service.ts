import { BadRequestException, Injectable } from "@nestjs/common";
import { RegisterUserDto } from "./register-user.dto";
import { UserEventRepository } from "src/infrastructure/repository/user-event.repo";
import { UserRepository } from "src/infrastructure/repository/user.repo";
import { UserEntity } from "src/domain/user/user.entity";
import { UserEventEnum } from "src/domain/user/user-event.enum";
import type { Request } from "express";

@Injectable()
export class RegisterUserService {
    constructor(
        private readonly userEventRepo: UserEventRepository,
        private readonly userRepo: UserRepository,
    ) { }

    // register user and save event also
    async registerUser(req: Request, body: RegisterUserDto) {
        //check if already exists using this email in event store
        const existingEvent = await this.userEventRepo.findByEmail(body.email);
        if (existingEvent) {
            throw new BadRequestException("User Already Exists with this Email");
        }

        //register user in DB
        const registeredUser = await this.userRepo.register(body);

        // event payload
        const eventData = {
            uuid: registeredUser.uuid,
            name: registeredUser.name,
            email: registeredUser.email,
        };

        // save register event
        await this.userEventRepo.saveEvent(
            registeredUser.uuid,
            UserEventEnum.USER_REGISTERED,
            eventData
        );

        return {
            message: "User Registered Success",
            user: {
                name: registeredUser.name,
                email: registeredUser.email,
                uuid: registeredUser.uuid,
            }
        };
    }

    // rebuild user data from events
    async rebuildByEmail(email: string) {
        // find first event using email
        const registrationEvent = await this.userEventRepo.findByEmail(email);
        if (!registrationEvent) {
            return {
                message: `User with email ${email} not found in Event Store.`,
                user: null
            };
        }

        const uuid = registrationEvent[0].aggregateId;

        // get all events of this user
        const events = await this.userEventRepo.getEventsByAggregateId(uuid);

        // rebuild user state from events
        const userState = events.reduce((state: UserEntity, event) => {
            if (event.type === UserEventEnum.USER_REGISTERED) {
                state.uuid = event.data.uuid;
                state.name = event.data.name;
                state.email = event.data.email;
            }
            return state;
        }, new UserEntity());

        return {
            message: "User state successfully rebuilt from Events",
            user: userState
        };
    }
}