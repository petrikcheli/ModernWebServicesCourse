import { useEffect, useState } from "react";
import { Button, Input, Table, Typography } from "antd";
import type { ColumnsType } from "antd/es/table";

const { Title, Text } = Typography;

interface Student {
  key: number;
  name: string;
}

function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);

  const [studentName, setStudentName] = useState<string>("");

  useEffect(() => {
    console.log(`Количество студентов: ${students.length}`);
  }, [students]);


  const handleAddStudent = (): void => {
    if (!studentName.trim()) return;

    const newStudent: Student = {
      key: Date.now(),
      name: studentName,
    };

    setStudents([...students, newStudent]);

    setStudentName("");
  };


  const handleDeleteStudent = (key: number): void => {
    setStudents(
      students.filter((student) => student.key !== key)
    );
  };


  const columns: ColumnsType<Student> = [
    {
      title: "ID",
      dataIndex: "key",
      key: "key",
    },
    {
      title: "Имя студента",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "Действия",
      key: "actions",
      render: (_, record) => (
        <Button
          danger
          onClick={() => handleDeleteStudent(record.key)}
        >
          Удалить
        </Button>
      ),
    },
  ];

  return (
    <div style={{ padding: 20 }}>
      <Title level={2}>Список студентов</Title>

      <div style={{ marginBottom: 20 }}>
        <Input
          placeholder="Введите имя студента"
          value={studentName}
          onChange={(e) => setStudentName(e.target.value)}
          style={{ width: 250, marginRight: 10 }}
        />

        <Button type="primary" onClick={handleAddStudent}>
          Добавить
        </Button>
      </div>

      <Text>
        Количество студентов: {students.length}
      </Text>

      <Table<Student>
        rowKey="key"
        columns={columns}
        dataSource={students}
        pagination={false}
        style={{ marginTop: 20 }}
      />
    </div>
  );
}

export default StudentsPage;