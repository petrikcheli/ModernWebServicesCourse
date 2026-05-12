import React, { useState } from 'react';
import { Form, Input, Button, Modal } from 'antd';

const { TextArea } = Input;

const Feedback: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState<any>(null);

  const onFinish = (values: any) => {
    setFormData(values);
    setIsModalOpen(true);
  };

  return (
    <div style={{ maxWidth: 600, margin: '40px auto' }}>
      <h1>Обратная связь</h1>

      <Form
        layout="vertical"
        onFinish={onFinish}
      >
        <Form.Item
          label="Имя"
          name="name"
          rules={[
            {
              required: true,
              message: 'Введите имя',
            },
          ]}
        >
          <Input placeholder="Введите имя" />
        </Form.Item>

        <Form.Item
          label="Email"
          name="email"
          rules={[
            {
              required: true,
              message: 'Введите email',
            },
            {
              type: 'email',
              message: 'Некорректный email',
            },
          ]}
        >
          <Input placeholder="Введите email" />
        </Form.Item>

        <Form.Item
          label="Сообщение"
          name="message"
          rules={[
            {
              required: true,
              message: 'Введите сообщение',
            },
          ]}
        >
          <TextArea
            rows={4}
            placeholder="Введите сообщение"
          />
        </Form.Item>

        <Button type="primary" htmlType="submit">
          Отправить
        </Button>
      </Form>

      <Modal
        title="Данные формы"
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
      >
        <p>
          <strong>Имя:</strong> {formData?.name}
        </p>

        <p>
          <strong>Email:</strong> {formData?.email}
        </p>

        <p>
          <strong>Сообщение:</strong> {formData?.message}
        </p>
      </Modal>
    </div>
  );
};

export default Feedback;