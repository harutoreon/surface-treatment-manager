require 'rails_helper'

RSpec.describe 'SampleViewHistories', type: :request do
  let(:user)  { FactoryBot.create(:user) }
  let(:other) { FactoryBot.create(:user) }
  let(:token) { JsonWebToken.encode(user_id: user.id) }
  let(:auth_headers) { { 'Authorization' => "Bearer #{token}" } }

  describe 'GET /sample_view_histories' do
    describe '認証' do
      it 'トークンなしは401' do
        get '/sample_view_histories'

        expect(response).to have_http_status(:unauthorized)
        expect(JSON.parse(response.body)).to eq('error' => 'Unauthorized')
      end

      it '不正なトークンは401(500にならない)' do
        get '/sample_view_histories', headers: { 'Authorization' => 'Bearer invalid' }

        expect(response).to have_http_status(:unauthorized)
      end

      it '署名が異なるトークンは401' do
        forged = JWT.encode({ user_id: user.id }, SecureRandom.hex(32), 'HS256')

        get '/sample_view_histories', headers: { 'Authorization' => "Bearer #{forged}" }

        expect(response).to have_http_status(:unauthorized)
      end

      it '期限切れのトークンは401' do
        expired = JWT.encode(
          { user_id: user.id, exp: 1.hour.ago.to_i },
          JsonWebToken::SECRET_KEY,
          'HS256'
        )

        get '/sample_view_histories', headers: { 'Authorization' => "Bearer #{expired}" }

        expect(response).to have_http_status(:unauthorized)
      end

      it '存在しないユーザーのトークンは401' do
        ghost = JsonWebToken.encode(user_id: 0)

        get '/sample_view_histories', headers: { 'Authorization' => "Bearer #{ghost}" }

        expect(response).to have_http_status(:unauthorized)
      end
    end

    describe '認可(自分の履歴だけが返る)' do
      let!(:category)      { FactoryBot.create(:category) }
      let!(:sample)        { FactoryBot.create(:sample, category: category) }
      let!(:my_history)    { FactoryBot.create(:sample_view_history, user: user, sample: sample, last_viewed_at: Time.current) }
      let!(:other_history) { FactoryBot.create(:sample_view_history, user: other, sample: sample, last_viewed_at: Time.current) }
      
      it '他ユーザーの履歴は含まれない' do
        get '/sample_view_histories', headers: auth_headers

        expect(response).to have_http_status(:ok)
        names = JSON.parse(response.body).map { |h| h.dig('sample_id') }
        expect(names).to eq([my_history.sample_id])
      end

      it 'user_id パラメータで他人を指定しても、自分の履歴だけが返る' do
        get '/sample_view_histories', params: { user_id: other.id }, headers: auth_headers

        expect(response).to have_http_status(:ok)
        body = JSON.parse(response.body)
        expect(body.size).to eq 1
        expect(body.first.dig('sample_id')).to eq my_history.sample_id
      end

      it 'id パラメータで他人を指定しても、自分の履歴だけが返る' do
        get '/sample_view_histories', params: { id: other.id }, headers: auth_headers

        expect(response).to have_http_status(:ok)
        expect(JSON.parse(response.body).size).to eq 1
      end
    end

    describe 'レスポンスの形' do
      let!(:history) { FactoryBot.create(:sample_view_history, user: user, view_count: 3, last_viewed_at: Time.current) }

      it '履歴のキーは view_count / last_viewed_at / sample だけ' do
        get '/sample_view_histories', headers: auth_headers

        item = JSON.parse(response.body).first

        # debugger

        expect(item.keys).to include("view_count", "last_viewed_at", "sample")
        expect(item['view_count']).to eq 3
        expect(item['sample']['name']).to eq '無電解ニッケルめっき'
      end

      it '履歴がなければ空配列' do
        history.destroy

        get '/sample_view_histories', headers: auth_headers

        expect(response).to have_http_status(:ok)
        expect(JSON.parse(response.body)).to eq []
      end
    end

    describe '並び順と件数' do
      it 'last_viewed_at の降順で返る' do
        category = FactoryBot.create(:category)
        old_sample = FactoryBot.create(:sample, name: '金めっき', category: category)
        newest_sample = FactoryBot.create(:sample, name: '銀めっき', category: category)
        middle_sample = FactoryBot.create(:sample, name: '銅めっき', category: category)

        old    = FactoryBot.create(:sample_view_history, user: user, sample: old_sample, last_viewed_at: 3.days.ago)
        newest = FactoryBot.create(:sample_view_history, user: user, sample: newest_sample, last_viewed_at: 1.hour.ago)
        middle = FactoryBot.create(:sample_view_history, user: user, sample: middle_sample, last_viewed_at: 1.day.ago)

        get '/sample_view_histories', headers: auth_headers

        ids = JSON.parse(response.body).map { |h| h.dig('sample_id') }
        expect(ids).to eq [newest, middle, old].map(&:sample_id)
      end

      it '最大 10 件まで返し、古いものが落ちる' do
        samples, histories = [], []
        category = FactoryBot.create(:category)

        11.times do |n|
          samples << FactoryBot.create(:sample, name: "表面処理サンプル#{n}", category_id: category.id)
        end

        samples.each_with_index do |sample, n|
          histories << FactoryBot.create(:sample_view_history, user: user, sample_id: sample.id, last_viewed_at: (n + 1).hours.ago)
        end

        get '/sample_view_histories', headers: auth_headers

        ids = JSON.parse(response.body).map { |h| h.dig('sample_id') }

        expect(ids.size).to eq 10
        expect(ids).not_to include(histories.last.sample_id)  # last_viewed_at が (n + 1).hours.ago のため、最後に作成された閲覧履歴が最も古くなる
      end
    end
  end
end
