import { ApiError } from "../../utils/api-error";
import { CloudinaryService } from "../cloudinary/cloudinary.service";
import { MailService } from "../mail/mail.service";
import { PrismaService } from "../prisma/prisma.service";
import { CreateSampleDTO } from "./dto/create-sample.dto";

export class SampleService {
  private prisma: PrismaService;
  private cloudinaryService: CloudinaryService;
  private mailService: MailService;

  constructor() {
    this.prisma = new PrismaService();
    this.cloudinaryService = new CloudinaryService();
    this.mailService = new MailService();
  }

  getSamples = async () => {
    const samples = await this.prisma.sample.findMany();
    return samples;
  };

  getSample = async (id: number) => {
    const sample = await this.prisma.sample.findFirst({
      where: { id },
    });

    if (!sample) {
      throw new ApiError("sample not found", 404);
    }

    return sample;
  };

  createSample = async (
    body: CreateSampleDTO,
    newImage?: Express.Multer.File
  ) => {
    let image = null;

    if (newImage) {
      const { secure_url } = await this.cloudinaryService.upload(newImage);
      image = secure_url;
    }

    await this.prisma.sample.create({
      data: { ...body, image },
    });

    await this.mailService.sendEmail(
      "nimiti8953@fixwap.com", // to
      "Welcome!", // subject
      "welcome", // template filename
      { message: "test" }, // context
    );

    return { message: "create sample success" };
  };
}
