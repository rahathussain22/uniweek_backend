import { Society } from "../model/society.model.js";
import { Admin } from "../model/admin.model.js";
import { APIError } from "../utils/APIError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
// Add Society Controller
const addSociety = asyncHandler(async (req, res) => {
  const { name, code, category, competitions, createdBy } = req.body || {};

  // 1️⃣ Presence checks
  if (!name || !code) {
    throw new APIError(400, "Name and code are required fields");
  }

  // 2️⃣ Format checks
  if (name.length < 2 || name.length > 100) {
    throw new APIError(400, "Name must be between 2 and 100 characters");
  }

  if (code.length < 2 || code.length > 20) {
    throw new APIError(400, "Code must be between 2 and 20 characters");
  }

  // Validate code format (alphanumeric with optional hyphens/underscores)
  const CODE_RE = /^[a-zA-Z0-9_-]+$/;
  if (!CODE_RE.test(code)) {
    throw new APIError(400, "Code can only contain letters, numbers, hyphens, and underscores");
  }

  // 3️⃣ Check if society with same code already exists
  const existingSociety = await Society.findOne({ code: code.toLowerCase() });
  if (existingSociety) {
    throw new APIError(409, "Society with this code already exists");
  }

  // 4️⃣ Verify that the creator (admin) exists
  const adminExists = await Admin.findById(createdBy);
  if (!adminExists) {
    throw new APIError(404, "Admin not found");
  }

  // 5️⃣ Create new society
  const society = new Society({
    name: name.trim(),
    code: code.toLowerCase().trim(),
    category: category?.trim(),
    competitions: Array.isArray(competitions) ? competitions : [],
    createdBy: createdBy
  });

  await society.save();

  // Populate the createdBy field for response
  await society.populate('createdBy', 'name email');

  res.status(201).json({
    success: true,
    message: "Society created successfully",
    data: {
      _id: society._id,
      name: society.name,
      code: society.code,
      category: society.category,
      competitions: society.competitions,
      createdBy: society.createdBy,
      createdAt: society.createdAt
    }
  });
  });
// Delete Society Controller
const deleteSociety = asyncHandler(async (req, res) => {
  const { societyId, adminId } = req.body;

  // 1️⃣ Presence check
  if (!societyId) {
    throw new APIError(400, "Society ID is required");
  }

  // 2️⃣ Validate society ID format
  if (!mongoose.Types.ObjectId.isValid(societyId)) {
    throw new APIError(400, "Invalid society ID format");
  }

  // 3️⃣ Check if society exists
  const society = await Society.findById(societyId);
  if (!society) {
    throw new APIError(404, "Society not found");
  }
  if(society.createdBy!==adminId){
    throw new APIError(401,"You are not the admin of this society")
  }



  // 6️⃣ Delete the society
  await Society.findByIdAndDelete(societyId);

  res.status(200).json({
    success: true,
    message: "Society deleted successfully",
    data: {
      _id: societyId,
      name: society.name,
      code: society.code
    }
  });
});
export {addSociety, deleteSociety}