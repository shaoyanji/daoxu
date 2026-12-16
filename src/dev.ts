import { node } from "@elysiajs/node";
import { Elysia } from "elysia";
import app from "./index.ts";

new Elysia({ adapter: node() }).use(app).listen(3007);
console.log("daoxu dev on http://127.0.0.1:3007");
