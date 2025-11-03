import { Module } from "@nestjs/common";
import { EmailService } from "./email.service";
import EventEmitter from "node:events";


@Module({
providers:[EmailService,EventEmitter],
exports:[]
})

export class EmailModule{}