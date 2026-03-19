import Divider from '../shared/Divider';
import Button from '../shared/Button';
import Card from '../shared/Card';
import Editor from '../shared/Editor';
import { useState } from 'react';
import { Card as AntCard, message, Skeleton } from 'antd';
import CatchError from '../../lib/CatchError';
import HttpInterceptor from '../../lib/HttpInterceptor';
import { v4 as uuid } from 'uuid';
import moment from 'moment';
import useSWR, { mutate } from 'swr';
import Fetcher from '../../lib/Fetcher';

const env = import.meta.env;

interface PostInterface {
  url: string;
  file: File;
}

const Post = () => {
  const [value, setValue] = useState('');
  const [fileData, setFileData] = useState<PostInterface | null>(null);

  const { data, isLoading } = useSWR('/post', Fetcher);

  const AttachFile = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*,video/*';
    input.click();

    input.onchange = () => {
      if (!input.files) return;

      const file = input.files[0];
      const url = URL.createObjectURL(file);

      setFileData({ url, file });
      input.remove();
    };
  };

  const createPost = async () => {
    try {
      if (!value && !fileData) {
        message.warning('Post cannot be empty');
        return;
      }

      let path = null;
      let type = null;

      if (fileData) {
        const ext = fileData.file.name.split('.').pop();
        path = `posts/${uuid()}.${ext}`;
        type = fileData.file.type;

        const payload = {
          path,
          status: 'public-read',
          type,
        };

        const options = {
          headers: {
            'Content-Type': type,
          },
        };

        const { data } = await HttpInterceptor.post('/storage/upload', payload);
        await HttpInterceptor.put(data.url, fileData.file, options);
      }

      const postData = {
        attachment: path,
        type,
        content: value,
      };

      await HttpInterceptor.post('/post', postData);

      mutate('/post');

      message.success('Post created successfully');

      setFileData(null);
      setValue('');
    } catch (error) {
      CatchError(error);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton active />
        <Skeleton active />
        <Skeleton active />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {value.length === 0 && (
        <h1 className="text-lg font-medium text-gray-400">
          Write your post here....
        </h1>
      )}

      {value.length > 0 && (
        <AntCard>
          <div className="space-y-3">
            {fileData && fileData.file.type.startsWith('image/') && (
              <img
                src={fileData.url}
                className="rounded-xl object-cover w-[100px]"
              />
            )}

            {fileData && fileData.file.type.startsWith('video/') && (
              <video
                src={fileData.url}
                className="rounded-xl object-cover w-full"
                controls
              />
            )}

            <div
              dangerouslySetInnerHTML={{ __html: value }}
              className="hard-reset"
            />

            <label className="text-gray-500">
              {moment().format('MMM DD, hh:mm A')}
            </label>
          </div>
        </AntCard>
      )}

      <Editor value={value} onChange={setValue} />

      <div className="space-x-3 mt-3">
        <Button type="danger" icon="attachment-line" onClick={AttachFile}>
          Attach
        </Button>

        {fileData && (
          <Button
            type="warning"
            icon="refresh-line"
            onClick={() => setFileData(null)}
          >
            Reset
          </Button>
        )}

        <Button type="primary" icon="arrow-right-line" onClick={createPost}>
          Post
        </Button>
      </div>

      {data?.data?.map((item: any) => (
        <Card key={item.id} divider>
          <div className="space-y-3">
            {item.attachment && item.type?.startsWith('image/') && (
              <img
                src={`${env.VITE_S3_URL}/${item.attachment}`}
                className="rounded-xl object-cover w-[100px]"
              />
            )}

            {item.attachment && item.type?.startsWith('video/') && (
              <video
                src={`${env.VITE_S3_URL}/${item.attachment}`}
                className="rounded-xl object-cover w-full"
                controls
              />
            )}

            <div
              className="font-normal text-gray-500 hard-reset"
              dangerouslySetInnerHTML={{ __html: item.content }}
            />

            <div className="flex justify-between items-center">
              <label className="text-sm font-normal">
                {moment(item.createdAt).format('YYYY MMM DD, hh:mm A')}
              </label>
            </div>

            <Divider />

            <div className="space-x-4">
              <Button icon="thumb-up-line" type="success" size="lg">
                20K
              </Button>

              <Button icon="thumb-down-line" type="info" size="lg">
                20K
              </Button>

              <Button icon="chat-3-line" type="secondary" size="lg">
                20K
              </Button>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
};

export default Post;