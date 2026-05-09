import { BadRequestException, Injectable } from "@nestjs/common";
import { RegisterUserDto } from "./register-user.dto";
import { UserRepository } from "src/infrastructure/repository/user.repo";
import type { Request } from "express";

@Injectable()
export class RegisterUserService {
    constructor(
        private readonly userRepo: UserRepository,
    ) { }

    async registerUser(req: Request, body: RegisterUserDto) {
        //check if already exists using this email
        const existingUser = await this.userRepo.findByEmail(body.email);
        console.log(existingUser);
        if (existingUser) {
            throw new BadRequestException("User Already Exists with this Email");
        }

        //register user in DB
        const registeredUser = this.userRepo.create(body);
        await this.userRepo.save(registeredUser);

        return {
            message: "User Registered Success",
            user: {
                name: registeredUser.name,
                email: registeredUser.email,
                uuid: registeredUser.uuid,
            }
        };
    }
}