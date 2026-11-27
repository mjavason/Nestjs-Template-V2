import { UserDocumentType } from '@common/models/user/user.schema';
import { Model } from 'mongoose';

export async function generateUniqueUserName(
  model: Model<UserDocumentType>,
  baseName: string,
): Promise<string> {
  const normalizedName = baseName.toLowerCase();
  let userName = normalizedName;
  let suffix = 0;

  while (await model.exists({ userName })) {
    suffix++;
    userName = `${normalizedName}${suffix}`;
  }

  return userName;
}

export async function generateUniqueUserNameFromEmail(
  model: Model<UserDocumentType>,
  email: string,
): Promise<string> {
  const baseName = email.split('@')[0].toLowerCase();
  return generateUniqueUserName(model, baseName);
}
