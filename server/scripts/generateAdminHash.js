import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import bcrypt from "bcryptjs";

const rl = readline.createInterface({ input, output });

const password = await rl.question("Enter a strong admin password: ");

if (password.length < 12) {
  console.log("Password must contain at least 12 characters.");
  rl.close();
  process.exit(1);
}

const hash = await bcrypt.hash(password, 12);

console.log("\nYour admin password hash:\n");
console.log(hash);

rl.close();
