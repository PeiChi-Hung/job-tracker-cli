import { execSync } from "child_process";
import { config, fetchProjectSchema } from "./config.js";

// Creates a new job application item in GitHub Projects with all field values

export async function createProjectItem(
  company,
  position,
  platform,
  referral,
  status,
  description = null
) {
  try {
    // Fetch live schema from GitHub Projects
    console.log("📡 Fetching project schema...");
    const schema = await fetchProjectSchema();
    console.log(`🚀 Creating job application for ${company}...`);

    // Validate and apply defaults using live schema
    const finalPosition =
      position && schema.optionIds.position[position]
        ? position
        : config.defaults.position;

    const finalPlatform =
      platform && schema.optionIds.platform[platform]
        ? platform
        : config.defaults.platform;

    const finalReferral = referral === true ? "Yes" : config.defaults.referral;

    const finalStatus =
      status && schema.optionIds.status[status]
        ? status
        : config.defaults.status;

    // Verify all final values have valid option IDs in live schema
    if (!schema.optionIds.position[finalPosition]) {
      throw new Error(`Invalid position: ${finalPosition}. Available: ${Object.keys(schema.optionIds.position).join(', ')}`);
    }
    if (!schema.optionIds.platform[finalPlatform]) {
      throw new Error(`Invalid platform: ${finalPlatform}. Available: ${Object.keys(schema.optionIds.platform).join(', ')}`);
    }
    if (!schema.optionIds.referral[finalReferral]) {
      throw new Error(`Invalid referral: ${finalReferral}. Available: ${Object.keys(schema.optionIds.referral).join(', ')}`);
    }
    if (!schema.optionIds.status[finalStatus]) {
      throw new Error(`Invalid status: ${finalStatus}. Available: ${Object.keys(schema.optionIds.status).join(', ')}`);
    }

    // Step 1: Create GitHub issue with default "Applied" label
    console.log("Creating GitHub issue...");
    const issueBody = {
      title: company,
      labels: ["Applied"],
    };

    if (description) {
      issueBody.body = description;
    }

    const jobCreation = execSync(
      `gh api repos/${config.userName}/${config.repoName}/issues --input -`,
      {
        input: JSON.stringify(issueBody),
        encoding: "utf8",
        maxBuffer: 1024 * 1024, // 1MB buffer
      }
    );
    console.log("Issue created successfully");
    const contentId = JSON.parse(jobCreation).node_id;

    // Step 2: Add issue to project
    console.log("Adding issue to project...");
    const addToProjectMutation = {
      query: `mutation($projectId: ID!, $contentId: ID!) {
        addProjectV2ItemById(input: {
          projectId: $projectId,
          contentId: $contentId
        }) {
          item {
            id
          }
        }
      }`,
      variables: {
        projectId: config.projectId,
        contentId: contentId,
      },
    };

    const projectItem = execSync("gh api graphql --input -", {
      input: JSON.stringify(addToProjectMutation),
      encoding: "utf8",
      maxBuffer: 1024 * 1024,
    });
    console.log("Added to project successfully");

    const itemId = JSON.parse(projectItem).data.addProjectV2ItemById.item.id;

    // Step 3: Update field values
    console.log(
      `📝 Setting position: ${finalPosition}, platform: ${finalPlatform}, referral: ${finalReferral}`
    );

    // Update position field
    const updatePositionMutation = {
      query: `mutation($projectId: ID!, $itemId: ID!, $fieldId: ID!, $optionId: String!) {
        updateProjectV2ItemFieldValue(input: {
          projectId: $projectId
          itemId: $itemId
          fieldId: $fieldId
          value: { singleSelectOptionId: $optionId }
        }) { clientMutationId }
      }`,
      variables: {
        projectId: config.projectId,
        itemId: itemId,
        fieldId: schema.fieldIds.position,
        optionId: schema.optionIds.position[finalPosition],
      },
    };

    execSync("gh api graphql --input -", {
      input: JSON.stringify(updatePositionMutation),
      encoding: "utf8",
      maxBuffer: 1024 * 1024,
    });

    // Update platform field
    const updatePlatformMutation = {
      query: `mutation($projectId: ID!, $itemId: ID!, $fieldId: ID!, $optionId: String!) {
        updateProjectV2ItemFieldValue(input: {
          projectId: $projectId
          itemId: $itemId
          fieldId: $fieldId
          value: { singleSelectOptionId: $optionId }
        }) { clientMutationId }
      }`,
      variables: {
        projectId: config.projectId,
        itemId: itemId,
        fieldId: schema.fieldIds.platform,
        optionId: schema.optionIds.platform[finalPlatform],
      },
    };

    execSync("gh api graphql --input -", {
      input: JSON.stringify(updatePlatformMutation),
      encoding: "utf8",
      maxBuffer: 1024 * 1024,
    });

    // Update referral field
    const updateReferralMutation = {
      query: `mutation($projectId: ID!, $itemId: ID!, $fieldId: ID!, $optionId: String!) {
        updateProjectV2ItemFieldValue(input: {
          projectId: $projectId
          itemId: $itemId
          fieldId: $fieldId
          value: { singleSelectOptionId: $optionId }
        }) { clientMutationId }
      }`,
      variables: {
        projectId: config.projectId,
        itemId: itemId,
        fieldId: schema.fieldIds.referral,
        optionId: schema.optionIds.referral[finalReferral],
      },
    };

    execSync("gh api graphql --input -", {
      input: JSON.stringify(updateReferralMutation),
      encoding: "utf8",
      maxBuffer: 1024 * 1024,
    });

    // Update status field
    const updateStatusMutation = {
      query: `mutation($projectId: ID!, $itemId: ID!, $fieldId: ID!, $optionId: String!) {
        updateProjectV2ItemFieldValue(input: {
          projectId: $projectId
          itemId: $itemId
          fieldId: $fieldId
          value: { singleSelectOptionId: $optionId }
        }) { clientMutationId }
      }`,
      variables: {
        projectId: config.projectId,
        itemId: itemId,
        fieldId: schema.fieldIds.status,
        optionId: schema.optionIds.status[finalStatus],
      },
    };

    execSync("gh api graphql --input -", {
      input: JSON.stringify(updateStatusMutation),
      encoding: "utf8",
      maxBuffer: 1024 * 1024,
    });

    // Update date field
    const today = new Date().toISOString().split("T")[0];
    const updateDateMutation = {
      query: `mutation($projectId: ID!, $itemId: ID!, $fieldId: ID!, $date: Date!) {
        updateProjectV2ItemFieldValue(input: {
          projectId: $projectId
          itemId: $itemId
          fieldId: $fieldId
          value: { date: $date }
        }) { clientMutationId }
      }`,
      variables: {
        projectId: config.projectId,
        itemId: itemId,
        fieldId: schema.fieldIds.date,
        date: today,
      },
    };

    execSync("gh api graphql --input -", {
      input: JSON.stringify(updateDateMutation),
      encoding: "utf8",
      maxBuffer: 1024 * 1024,
    });

    console.log("✅ Job application added successfully!");
    return { success: true };
  } catch (error) {
    console.error("❌ Error creating job application:", error.message);
    throw error;
  }
}
