#!/usr/bin/env node

import { program } from "commander";
import { createProjectItem } from "./github.js";
import { config, fetchProjectSchema } from "./config.js";
import inquirer from "inquirer";

async function add(company, options) {
  try {
    const position = options.position || (await promptForPosition());

    await createProjectItem(
      company,
      position,
      options.platform,
      options.referral,
      options.status
    );
  } catch (error) {
    console.error("Failed to add job application:", error.message);
    process.exit(1);
  }
}

async function promptForPosition() {
  // Fetch live schema to get actual GitHub option names
  const schema = await fetchProjectSchema();
  const positions = Object.keys(schema.optionIds.position);

  const choices = positions.map((pos) => ({
    name: pos, // Use actual GitHub name directly - no mapping!
    value: pos,
  }));

  choices.push({ name: "Other (enter manually)", value: "custom" });

  const answers = await inquirer.prompt([
    {
      type: "list",
      name: "position",
      message: "Select a job position:",
      choices: choices,
      default: config.defaults.position,
    },
  ]);

  if (answers.position === "custom") {
    const customAnswer = await inquirer.prompt([
      {
        type: "input",
        name: "customPosition",
        message: "Enter position name (must match GitHub Project exactly):",
        validate: (input) => {
          if (input.trim().length === 0) {
            return "Position cannot be empty";
          }
          return true;
        },
      },
    ]);
    return customAnswer.customPosition.trim();
  }

  return answers.position;
}

program
  .command("add")
  .argument("<company>", "Company name")
  .option("-p, --position <position>", "Job position")
  .option("--platform <platform>", "Platform used to apply")
  .option("--referral", "Mark as referral (sets to yes)")
  .description("Add a new job to the tracker")
  .action(add);

program.parse();
