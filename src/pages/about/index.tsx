import React, { useState } from 'react';
import { Layout, Typography, Button, Modal, Image, Card } from 'antd';
import foto_proger from '@/assets/foto_proger.jpg';

const { Header, Content, Footer } = Layout;
const { Title, Paragraph } = Typography;

const About: React.FC = () => {
  const [open, setOpen] = useState(false);

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ display: 'flex', alignItems: 'center' }}>
        <Title level={3} style={{ color: '#fff', margin: 0 }}>
          О программе
        </Title>
      </Header>

      <Content style={{ padding: '40px' }}>
        <Card style={{ maxWidth: 700, margin: '0 auto' }}>
          <Title level={2}>Практическая работа</Title>

          <Paragraph>
            Веб страничка about
          </Paragraph>

          <Button type="primary" onClick={() => setOpen(true)}>
            Показать разработчика
          </Button>
        </Card>

        <Modal
          title="Разработчик"
          open={open}
          onCancel={() => setOpen(false)}
          footer={null}
        >
          <Image
            width={250}
            src={foto_proger}
            alt="developer"
          />

          <Paragraph style={{ marginTop: 16 }}>
            Разработчик
          </Paragraph>
        </Modal>
      </Content>

      <Footer style={{ textAlign: 'center' }}>
        2026 Йоу
      </Footer>
    </Layout>
  );
};

export default About;