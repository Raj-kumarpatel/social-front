

import { Swiper, SwiperSlide } from 'swiper/react';

import 'swiper/css';
import Card from '../../shared/Card';
import SmallButton from '../../shared/Small.Button';
import { useState } from 'react';
import useSWR, { mutate } from 'swr';
import HttpInterceptor from '../../../lib/HttpInterceptor';
import { toast } from 'react-toastify';
import CatchError from '../../../lib/CatchError';
import Fetcher from '../../../lib/Fetcher';
import { Empty, Skeleton } from 'antd';

const FriendRequest = () => {
   
   const [loading, setLoading] = useState({ state: false, index: 0 });
  const { data, isLoading } = useSWR('/friend/request', Fetcher);

  const acceptFriendRequest = async (id: string, index: number) => {
    try {
      setLoading({ state: true, index });
      await HttpInterceptor.put(`/friend/${id}`,{status:"accepted"});
      toast.success('friend request updated', { position: 'top-center' });
      mutate('/friend/request');
       mutate("/friend")
    } catch (error) {
      CatchError(error);
    } finally {
      setLoading({ state: false, index: 0 });
    }
  };

  return (
    <Card title="Requests" divider>
       {isLoading && <Skeleton active />}
      <div>
        <Swiper 
         slidesPerView={2}
          spaceBetween={30} 
          className="mySwiper"
       
          >
          {
           data?.data.map((item: any, index: number) => {
              return <SwiperSlide className="index">
                   <div className='flex flex-col border border-gray-200 p-3 rounded-lg items-center gap-2'>
                    <img src={item.user.image || '/Images/Avatar.jpg'} className='w-16 h-16 rounded-full object-cover'/>

                   <h1 className='text-base font-medium  text-black'>{item.user.name}</h1>
                   <SmallButton 
                   type='success'
                    icon='user-add-line'
                      loading={loading.state && loading.index === index}
                     onClick={() => acceptFriendRequest(item._id, index)}
                    >
                     Accept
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

export default FriendRequest;
