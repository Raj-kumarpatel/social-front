import { Swiper, SwiperSlide } from 'swiper/react';

import 'swiper/css';
import Card from '../../shared/Card';
import SmallButton from '../../shared/Small.Button';
import { useState } from 'react';
import useSWR, { mutate } from 'swr';
import Fetcher from '../../../lib/Fetcher';
import HttpInterceptor from '../../../lib/HttpInterceptor';
import { toast } from 'react-toastify';
import CatchError from '../../../lib/CatchError';
import { Empty, Skeleton } from 'antd';

const FriendSuggestion = () => {
   const [loading, setLoading] = useState({ state: false, index: 0 });
  const { data, isLoading } = useSWR('/friend/suggestion', Fetcher);

  const sendFriendRequest = async (id: string, index: number) => {
    try {
      setLoading({ state: true, index });
      await HttpInterceptor.post('/friend', { friend: id });
      toast.success('friend request sent!', { position: 'top-center' });
      mutate('/friend/suggestion');
       mutate("/friend")
    } catch (error) {
      CatchError(error);
    } finally {
      setLoading({ state: false, index: 0 });
    }
  };

  return (
    <Card title="Suggestions" divider>
     
       {isLoading && <Skeleton active />}
      <div>
        <Swiper 
         slidesPerView={2}
          spaceBetween={30} 
          className="mySwiper"
     
          >
          {
           data?.data .map((item: any, index: number) => {
              return <SwiperSlide className="index">
                   <div className='flex flex-col border border-gray-200 p-3 rounded-lg items-center gap-2'>
                    <img src={item.image || '/Images/Avatar.jpg'} className='w-16 h-16 rounded-full object-cover'/>

                   <h1 className='text-base font-medium  text-black capitalize'>{item.name}</h1>
                   <SmallButton 
                   type='success'
                    icon='user-add-line'
                    loading={loading.state && loading.index === index}
                     onClick={() => sendFriendRequest(item._id, index)}
                    >
                    Add
                    </SmallButton>

                   </div>
              


                </SwiperSlide>;
            })}
        </Swiper>
        { (data?.data && data?.data.length ===0) && <Empty/>}
      </div>
    </Card>
  );
};

export default FriendSuggestion;
