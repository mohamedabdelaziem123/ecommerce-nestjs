import {
  registerDecorator,
  ValidationOptions,
  ValidationArguments,
  ValidatorConstraintInterface,
  ValidatorConstraint,
} from 'class-validator';
import { Types } from 'mongoose';

@ValidatorConstraint({ name: 'MongodbIds', async: false })
export class MongodbIds implements ValidatorConstraintInterface {
  validate(ids: Types.ObjectId[], args: ValidationArguments) {
    if (Array.isArray(ids)) {
      // Returns true only if EVERY item in the array is a valid ObjectId
      return ids.every((id) => Types.ObjectId.isValid(id));
    }

    return Types.ObjectId.isValid(ids);
  }

  defaultMessage(args: ValidationArguments) {
    return `in-valid mongodb Ids format`;
  }
}

@ValidatorConstraint({ name: 'MatchingFields', async: false })
export class MatchingFields implements ValidatorConstraintInterface {
  validate(value: string, args: ValidationArguments) {
    const relatedValue = (args.object as any)[args.constraints[0]];

    return value === relatedValue;
  }

  defaultMessage(args: ValidationArguments) {
    return `${args.constraints[0]} : ${(args.object as any)[args.constraints[0]]} does not match the ${args.property} : $value`;
  }
}

export function IsMatching(
  property: string,
  validationOptions?: ValidationOptions,
) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      name: 'isMatching',
      target: object.constructor,
      propertyName: propertyName,
      constraints: [property],
      options: validationOptions,
      validator: MatchingFields,
    });
  };
}
