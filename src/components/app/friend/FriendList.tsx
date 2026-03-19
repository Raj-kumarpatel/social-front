import type { FC } from 'react';
import Card from '../../shared/Card';
import IconButton from '../../shared/IconButton';
import useSWR, { mutate } from 'swr';
import Fetcher from '../../../lib/Fetcher';
import { Empty, Skeleton } from 'antd';
import Error from '../../shared/Error';
import HttpInterceptor from '../../../lib/HttpInterceptor';
import { toast } from 'react-toastify';
import CatchError from '../../../lib/CatchError';
interface FriendListInterface {
  gaps?: number;
  columns?: number;
}
const FriendList: FC<FriendListInterface> = ({ gaps = 2, columns = 3 }) => {
  const { data, error, isLoading } = useSWR('/friend', Fetcher);
  if (isLoading) {
    return <Skeleton active />;
  }

  if (error) {
    return <Error message={error.message} />;
  }
  const deleteFriend = async (id: string) => {
    try {
      await HttpInterceptor(`/friend/${id}`);
      toast.success('friend deleted', { position: 'top-center' });
      mutate('/friend');
      mutate('/friend/suggestion');
    } catch (error) {
      CatchError(error);
    }
  };

  return (
    <div className={`grid grid-cols-${columns} gap-${gaps}`}>
      {
       data?.data.map((item: any) => {
          return (
            <Card>
              <div className="flex flex-col items-center gap-3">
                <img
                  src={item.friend.image || '/Images/Avatar.jpg'}
                  className="w-16 h-16 rounded-full object-cover"
                />

                <h1 className="text-base font-medium  text-black">{item.friend.name}</h1>
                {item.status === 'accepted' ? (
                  <button
                    onClick={() => deleteFriend(item._id)}
                    className=" whitespace-nowrap flex px-2 py-1 rounded bg-rose-400 hover:bg-rose-500 text-white text-sm"
                  >
                    <i className="ri-user-minus-line mr-1"></i>
                    Unfriend
                  </button>
                ) : (
                  <button className="whitespace-nowrap px-2 py-1 rounded bg-slate-400 hover:bg-slate-300 text-white text-sm">
                    <i className="ri-check-double-fill mr-1"></i>
                    request sent
                  </button>
                )}
              </div>
              <div className="flex gap-3 mt-3 w-full">
                <IconButton icon="chat-ai-line" type="warning" />
                <IconButton icon="phone-line" type="success" />
                <IconButton icon="video-on-ai-line" type="danger" />
              </div>
            </Card>
          );
        })}
         { (data?.data && data?.data.length ===0) && <Empty/>}
    </div>
  );
};

export default FriendList;
