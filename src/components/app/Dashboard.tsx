
import IconButton from '../shared/IconButton';
import Divider from '../shared/Divider';
import Button from '../shared/Button';
import Card from '../shared/Card';

const Post = () => {
  return (
    <div className='space-y-8'>
      {Array(10)
        .fill(0)
        .map((_, index) => (
          <Card key={index} divider>
            <div className='space-y-3'>
              <h1 className="font-normal text-black text-gray-500">
                Lorem ipsum dolor sit amet consectetur adipisicing elit. Fugiat temporibus,
                consequuntur delectus sequi voluptas voluptatibus alias soluta iure. Iure accusamus
                aperiam id earum, voluptatem at laboriosam veritatis voluptatum facere? Soluta!
              </h1>
              <div className="flex justify-between items-center">
                <label className="text-sm font-normal">Jan 2, 2030 07:00 Pm</label>
                <div className="flex gap-4">
                  <IconButton type="secondary" icon="edit-line"></IconButton>
                  <IconButton type="danger" icon="delete-bin-4-line"></IconButton>
                </div>
              </div>
              <Divider />
              <div className="space-x-4">
                <Button icon="thumb-up-line" type="success" size="lg">
                  20K
                </Button>
                <Button icon="thumb-down-line" type="info" size="lg">
                  20K
                </Button>
                <Button icon="chat-ai-line" type="secondary" size="lg">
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
