
import HttpInterceptor from './HttpInterceptor';

export const Fetcher = (url: string) => {
  try {
    const data = HttpInterceptor(url);
    return data;
  } catch (error: any) {
    throw new Error(error);
  }
};
export default Fetcher