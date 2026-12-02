import { useEffect, useState } from 'react';
import { Button, Col, Divider, Form, Input, Row, Select, Space, Typography } from 'antd';
import { useTranslation } from 'react-i18next';
import settingService from 'services/settings';
import { toast } from 'react-toastify';
import { shallowEqual, useDispatch, useSelector } from 'react-redux';
import { disableRefetch, setMenuData } from 'redux/slices/menu';
import { fetchSettings as getSettings } from 'redux/slices/globalSettings';
import Loading from 'components/loading';
import useDemo from 'helpers/useDemo';
import Card from 'components/card';

export default function PaymentGateway() {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const { activeMenu } = useSelector((state) => state.menu, shallowEqual);
  const dispatch = useDispatch();

  const [loading, setLoading] = useState(false);
  const [loadingBtn, setLoadingBtn] = useState(false);
  const { isDemo } = useDemo();

  const createSettings = (list) =>
    Object.assign({}, ...list.map((item) => ({ [item.key]: item.value })));

  const fetchSettings = () => {
    setLoading(true);
    settingService
      .get()
      .then((res) => {
        form.setFieldsValue(createSettings(res.data));
      })
      .finally(() => {
        setLoading(false);
        dispatch(disableRefetch(activeMenu));
      });
  };

  const onFinish = (values) => {
    setLoadingBtn(true);
    settingService
      .update(values)
      .then(() => {
        toast.success(t('successfully.updated'));
        dispatch(getSettings());
      })
      .finally(() => setLoadingBtn(false));
  };

  useEffect(() => {
    fetchSettings();
    // eslint-disable-next-line
  }, []);

  return (
    <Loading isFetching={loading}>
      <Card title={t('payment.gateway')}>
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Row gutter={[12, 12]}>
            <Col span={24}>
              <Form.Item label="Active Gateway" name="payment_gateway">
                <Select
                  options={[
                    { value: 'paystack', label: 'Paystack' },
                    { value: 'flutterwave', label: 'Flutterwave' },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>

          <Divider />

          <Row gutter={[12, 12]}>
            <Col span={24}>
              <Form.Item label="Paystack Secret Key" name="paystack_secret_key">
                <Input.Password placeholder="sk_live_..." />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item label="Paystack Public Key" name="paystack_public_key">
                <Input placeholder="pk_live_..." />
              </Form.Item>
            </Col>
          </Row>

          <Divider />

          <Row gutter={[12, 12]}>
            <Col span={24}>
              <Form.Item label="Flutterwave Secret Key" name="flutterwave_secret_key">
                <Input.Password placeholder="FLWSECRET-..." />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item>
            <Space>
              <Button
                type="primary"
                loading={loadingBtn}
                onClick={() => (isDemo ? toast.warning(t('cannot.work.demo')) : form.submit())}
              >
                {t('save')}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </Loading>
  );
}
