import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { execSync } from "child_process";

// Get the directory of this config file
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = join(__dirname, "..");

// Load .env from project root
dotenv.config({ path: join(projectRoot, ".env") });

// Configuration for GitHub Projects V2 API integration
// Contains field IDs, option IDs, and default values for job application tracking

export const config = {
  userName: process.env.USERNAME,
  repoName: process.env.REPO_NAME,
  projectId: process.env.PROJECT_ID,

  defaults: {
    position: "SDE",
    platform: "LinkedIn",
    status: "In Progress",
    referral: "No",
  },
};

// Dynamic schema fetching function - uses actual GitHub option names directly
export async function fetchProjectSchema() {
  // Your implementation here
  // Use GraphQL query with gh api graphql to get project fields and their options
  // Return object matching the structure of config.optionIds
  try {
    const query = `
        {
          node(id: "${config.projectId}") {
            ... on ProjectV2 {
              id
              title
              fields(first: 20) {
                nodes {
                  ... on ProjectV2Field {
                    id
                    name
                    dataType
                  }
                  ... on ProjectV2SingleSelectField {
                    id
                    name
                    dataType
                    options {
                      id
                      name
                    }
                  }
                }
              }
            }
          }
        }`;

    const result = execSync("gh api graphql --input -", {
      input: JSON.stringify({ query }),
      encoding: "utf8",
      maxBuffer: 1024 * 1024,
    });

    const data = JSON.parse(result);

    // Transform the response to match config structure
    const optionIds = {};
    const fieldIds = {};

    data.data.node.fields.nodes.forEach((field) => {
      const fieldKey = field.name.toLowerCase(); // Simple lowercase field name
      fieldIds[fieldKey] = field.id;

      if (field.dataType === "SINGLE_SELECT" && field.options) {
        optionIds[fieldKey] = {};

        field.options.forEach((option) => {
          // Use actual GitHub option name directly - no conversion!
          optionIds[fieldKey][option.name] = option.id;
        });
      }
    });

    return { optionIds, fieldIds };
  } catch (error) {
    console.error("Failed to fetch project schema:", error.message);
    // Fall back to empty schema if fetch fails
    return { optionIds: {}, fieldIds: {} };
  }
}
