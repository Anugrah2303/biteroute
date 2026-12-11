import { createCrudSlice } from "@/store/createCrudSlice";
import { ICategory, IDeliveryArea, IProduct, IProductOption, ISlider } from "@/interfaces";

export const sliderSlice = createCrudSlice<ISlider>("sliders", "/sliders");
export const categorySlice = createCrudSlice<ICategory>("categories", "/categories");
export const optionSlice = createCrudSlice<IProductOption>("options", "/options");
export const productSlice = createCrudSlice<IProduct>("products", "/products");
export const areaSlice = createCrudSlice<IDeliveryArea>("areas", "/delivery-areas");
