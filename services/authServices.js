import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/user.js";

const register = async (data) => {
    const { Name, Email, CPF, Telefone, Idade, password, role } = data;

    if (!Name || !Email || !Idade || !password) {
        throw new Error("Nome, email, e senha são obrigatorios")
    }

    const userExists = await UserActivation.findOne({ Email });

    if (userExists) {
        throw new Error("Já existe um usuário com este email")
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const User = await UserActivation.create({
        Name,
        Email,
        CPF,
        password: hashedPassword,
        Telefone,
        Idade,
        role: role || "User",
        ativo: true,
    });

    return {
        _id: User._id,
        Name: User.Name,
        Email: User.Email,
        CPF: User.CPF,
        Telefone: User.Email,
        Idade: User.Idade,
        role: User.role,
        ativo: User.ativo,
    }

}

const login = async (data) => {
    const { Email, password } = data;

    if (!Email || !password) {

        throw new Error("Email e senha são obrigatorios")

    }

    const user = await User.findOne({ Email }).select("+password");

    if (!user) {
        throw new Error("Email or passord invalid");
    }

    if (user.active === false) {
        throw new Error("User is deactivated");
    }

    const passordIsCorrect = await bcrypt.compare(password, user.password);

    if (!passordIsCorrect) {
        throw new Error("Passord invalid");
    }

    const token = jwt.sign(
        {
            id: user._id,
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || "1d",
        }
    )


    return {
        user: {
            _id: User._id,
            Name: User.Name,
            Email: User.Email,
            CPF: User.CPF,
            Telefone: User.Email,
            Idade: User.Idade,
            role: User.role,
            ativo: User.ativo,

        },
        token,

    };

}
export default {
    register,
    login
}

