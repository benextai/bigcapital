import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { IsOptional } from '@/common/decorators/Validators';
import { ContactAddressDto } from '@/modules/Customers/dtos/ContactAddress.dto';

export class VendorBankDetailsDto extends ContactAddressDto {
  @ApiProperty({ required: false, description: 'Bank account holder name' })
  @IsOptional()
  @IsString()
  bankAccountHolderName?: string;

  @ApiProperty({ required: false, description: 'Bank name' })
  @IsOptional()
  @IsString()
  bankName?: string;

  @ApiProperty({ required: false, description: 'Bank account number' })
  @IsOptional()
  @IsString()
  bankAccountNumber?: string;

  @ApiProperty({ required: false, description: 'Bank branch' })
  @IsOptional()
  @IsString()
  bankBranch?: string;

  @ApiProperty({ required: false, description: 'IFSC / SWIFT / routing code' })
  @IsOptional()
  @IsString()
  bankCode?: string;
}
