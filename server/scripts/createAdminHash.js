import bcrypt from "bcryptjs";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

const rl = readline.createInterface({ input, output });

try {
  const password = await rl.question("Enter your new admin password: ");

  if (password.length < 12) {
    console.log("Password must be at least 12 characters long.");
    process.exitCode = 1;
  } else {
    const hash = await bcrypt.hash(password, 12);

    console.log("\nYour admin password hash:\n");
    console.log(hash);
    console.log("\nCopy this hash into ADMIN_PASSWORD_HASH in your .env file.");
  }
} finally {
  rl.close();
}
