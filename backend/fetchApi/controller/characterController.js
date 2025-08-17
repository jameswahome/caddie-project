//@ts-check
import Character from "../../models/Character.js";
import validator from "validator";

const getCharacters = async (req, res) => {
  try {
    const characters = await Character.find();
    res.status(200).json({
      data: characters,
    });
  } catch (err) {
    res.status(500).json({
      message: "Something went wrong!",
    });
  }
};

const getCharacter = async (req, res) => {
  try {
    const character = await Character.findById(req.params.id);
    if (!character) {
      return res.status(404).json({
        message: "Character not found!",
      });
    }
    res.status(200).json({
      data: character,
    });
  } catch (err) {
    res.status(500).json({
      message: "Something went wrong!",
    });
  }
};

const createCharacter = async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name || !validator.isLength(name, { min: 3 })) {
      return res.status(400).json({
        message: "Name must be at least 3 characters long",
      });
    }
    const nameLowerCase = name.toLowerCase().trim();

    const existingCharacter = await Character.findOne({
      name: nameLowerCase,
    });
    if (existingCharacter) {
      return res.status(400).json({
        message: "Character already exists!",
      });
    }

    const character = await Character.create({
      name: nameLowerCase,
      description: description?.toLowerCase().trim() || "",
    });
    res.status(201).json({
      data: character,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({
      message: "Something went wrong!",
    });
  }
};

const updateCharacter = async (req, res) => {
  try {
    const { name, description } = req.body;
    const id = req.params.id;
    if (!id) {
      return res.status(400).json({
        message: "Id is required",
      });
    }
    if (!name || !validator.isLength(name, { min: 3 })) {
      return res.status(400).json({
        message: "Name must be at least 3 characters long",
      });
    }
    const nameLowerCase = name.toLowerCase().trim();

    const existingCharacter = await Character.findOne({
      name: nameLowerCase,
      _id: {
        $ne: id,
      },
    });
    if (existingCharacter) {
      return res.status(400).json({
        message: "Character already exists!",
      });
    }

    const character = await Character.findById(id);
    if (!character) {
      return res.status(404).json({
        message: "Character not found!",
      });
    }
    character.updateOne({
      name: nameLowerCase,
      description: description.toLowerCase().trim(),
    });
    await character.save();
    res.status(201).json({
      data: character,
    });
  } catch (err) {
    res.status(500).json({
      message: "Something went wrong!",
    });
  }
};

const deleteCharacter = async (req, res) => {
  try {
    const id = req.params.id;
    if (!id) {
      return res.status(400).json({
        message: "Id is required",
      });
    }
    const character = await Character.findById(id);
    if (!character) {
      return res.status(404).json({
        message: "Character not found!",
      });
    }
    await character.deleteOne();
    res.status(200).json({
      message: "Character deleted successfully!",
    });
  } catch (err) {
    res.status(500).json({
      message: "Something went wrong!",
    });
  }
};

export {
  getCharacters,
  getCharacter,
  createCharacter,
  updateCharacter,
  deleteCharacter,
};
