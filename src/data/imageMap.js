import babyCareImg from '../assets/images/prod-baby-care.jpg';
import equipmentImg from '../assets/images/prod-equipment.jpg';
import otcImg from '../assets/images/prod-otc.jpg';
import personalCareImg from '../assets/images/prod-personal-care.jpg';
import prescriptionImg from '../assets/images/prod-prescription.jpg';
import vitaminsImg from '../assets/images/prod-vitamins.jpg';

export const PRODUCT_IMAGE_MAP = {
  prescription: prescriptionImg,
  otc: otcImg,
  vitamins: vitaminsImg,
  personalCare: personalCareImg,
  babyCare: babyCareImg,
  equipment: equipmentImg,
};

export function getProductImage(imageKey) {
  return PRODUCT_IMAGE_MAP[imageKey] || vitaminsImg;
}
