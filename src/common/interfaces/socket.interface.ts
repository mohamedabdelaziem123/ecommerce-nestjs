import { Socket } from "socket.io";
import { JwtPayload } from "jsonwebtoken";
import { HUserDocument } from "src/DB";

export interface IAuthSocket extends Socket {
   credentials?:{
        user:HUserDocument;
        decoded:JwtPayload;

    }
}