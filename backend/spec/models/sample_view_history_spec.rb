require "rails_helper"

RSpec.describe SampleViewHistory, type: :model do
  describe "ファクトリー" do
    let(:history) { FactoryBot.build(:sample_view_history) }

    it "有効なファクトリを持つ" do
      expect(history).to be_valid
    end
  end

  describe "アソシエーション" do
    let(:history) { FactoryBot.build(:sample_view_history) }

    it "user に属する" do
      history.save
      expect(history.user).to be_a(User)
    end

    it "sample に属する" do
      history.save
      expect(history.sample).to be_a(Sample)
    end

    it "user がなければ無効" do
      history.user = nil
      expect(history).not_to be_valid
      expect(history.errors[:user]).to be_present
    end

    it "sample がなければ無効" do
      history.sample = nil
      expect(history).not_to be_valid
      expect(history.errors[:sample]).to be_present
    end
  end

  describe "バリデーション" do
    describe "#view_count" do
      let(:history) { FactoryBot.build(:sample_view_history) }

      it "0 は有効(境界値)" do
        history.view_count = 0
        expect(history).to be_valid
      end

      it "負数は無効" do
        history.view_count = -1
        expect(history).not_to be_valid
        expect(history.errors[:view_count]).to be_present
      end

      it "小数は無効" do
        history.view_count = 1.5
        expect(history).not_to be_valid
      end

      it "nil は無効" do
        history.view_count = nil
        expect(history).not_to be_valid
      end
    end

    describe "#last_viewed_at" do
      let(:history) { FactoryBot.build(:sample_view_history) }

      it "nil は無効" do
        history.last_viewed_at = nil
        expect(history).not_to be_valid
        expect(history.errors[:last_viewed_at]).to be_present
      end
    end
  end

  describe "データベース制約" do
    let(:user) { FactoryBot.create(:user) }
    let(:sample) { FactoryBot.create(:sample) }
    before { FactoryBot.create(:sample_view_history, user: user, sample: sample) }

    it "同じユーザーが同じサンプルの履歴を重複して持てない" do
      expect{ FactoryBot.create(:sample_view_history, user: user, sample: sample) }.to raise_error(ActiveRecord::RecordNotUnique)
    end

    it "別ユーザーなら同じサンプルの履歴を持てる" do
      other = FactoryBot.create(:user)
      expect{ FactoryBot.create(:sample_view_history, user: other, sample: sample) }.not_to raise_error
    end

    it "同じサンプルでも別サンプルなら履歴を持てる" do
      category_id = sample.category.id
      other_sample = FactoryBot.create(:sample, category_id: category_id)
      expect{ FactoryBot.create(:sample_view_history, user: user, sample: other_sample) }.not_to raise_error
    end
  end

  describe '.record!' do
    let(:user) { FactoryBot.create(:user) }
    let(:sample) { FactoryBot.create(:sample) }

    context '初めて閲覧する場合' do
      it '履歴レコードを 1 件作成する' do
        expect { described_class.record!(user: user, sample: sample) }.to change(described_class, :count).by(1)
      end

      it 'user と sample に紐づく履歴が作られる' do
        described_class.record!(user: user, sample: sample)

        history = described_class.find_by!(user: user, sample: sample)
        expect(history.user).to eq(user)
        expect(history.sample).to eq(sample)
      end

      it 'view_countが 1 になる' do
        described_class.record!(user: user, sample: sample)

        history = described_class.find_by!(user: user, sample: sample)
        expect(history.view_count).to eq(1)
      end

      it 'last_viewed_at が現在時刻になる' do
        freeze_time do
          described_class.record!(user: user, sample: sample)

          history = described_class.find_by!(user: user, sample: sample)
          expect(history.last_viewed_at).to eq(Time.current)
        end
      end
    end

    context '以前に閲覧したことがある場合' do
      let!(:history) do
        FactoryBot.create(:sample_view_history, user: user, sample: sample, view_count: 3, last_viewed_at: 1.day.ago)
      end

      it '例外を起こさない' do
        expect { described_class.record!(user: user, sample: sample) }.not_to raise_error
      end

      it '履歴レコードを増やさない' do
        expect { described_class.record!(user: user, sample: sample) }.not_to change(described_class, :count)
      end

      it 'view_count を 1 加算する' do
        expect { described_class.record!(user: user, sample: sample) }.to change { history.reload.view_count }.from(3).to(4)
      end

      it 'last_viewed_at を現在時刻にする' do
        freeze_time do
          described_class.record!(user: user, sample: sample)

          expect(history.reload.last_viewed_at).to eq(Time.current)
        end
      end

      it 'updated_atも現在時刻に更新する' do
        freeze_time do
          described_class.record!(user: user, sample: sample)

          expect(history.reload.updated_at).to eq(Time.current)
        end
      end
    end

    context '同じユーザーが同じサンプルを繰り返し閲覧する場合' do
      it 'レコードは 1 件のままで view_count だけが累積する' do
        3.times { described_class.record!(user: user, sample: sample) }

        expect(described_class.where(user: user, sample: sample).count).to eq(1)
        expect(described_class.find_by!(user: user, sample: sample).view_count).to eq(3)
      end
    end

    context 'INSERT が一意制約違反になった場合 (並行アクセスで他のリクエストが先に作成した想定)' do
      let!(:history) do
        FactoryBot.create(:sample_view_history, user: user, sample: sample, view_count: 3)
      end

      # create_or_find_by! の内部が create! を呼ぶことに依存した簡易的な再現。
      # 本物の並行実行 (スレッド + トランザクション外) の検証ではない。
      before do
        allow(described_class).to receive(:create!).and_raise(ActiveRecord::RecordNotUnique)
      end

      it '既存の履歴を取得して view_count を加算する' do
        expect { described_class.record!(user: user, sample: sample) }.to change { history.reload.view_count }.from(3).to(4)
      end

      it '履歴レコードは増えない' do
        expect { described_class.record!(user: user, sample: sample) }.not_to change(described_class, :count)
      end
    end

    context '別ユーザー・別のサンプルの履歴がある場合' do
      let(:other_user) { FactoryBot.create(:user) }
      let(:other_sample) { FactoryBot.create(:sample, category_id: sample.category.id) }

      it 'ユーザーごとに別々の履歴として記録する' do
        described_class.record!(user: user, sample: sample)
        described_class.record!(user: other_user, sample: sample)

        expect(described_class.count).to eq(2)
        expect(described_class.find_by!(user: user, sample: sample).view_count).to eq(1)
        expect(described_class.find_by!(user: other_user, sample: sample).view_count).to eq(1)
      end

      it 'サンプルごとに別々の履歴として記録する' do
        described_class.record!(user: user, sample: sample)
        described_class.record!(user: user, sample: other_sample)

        expect(described_class.count).to eq(2)
        expect(described_class.find_by!(user: user, sample: sample).view_count).to eq(1)
        expect(described_class.find_by!(user: user, sample: other_sample).view_count).to eq(1)
      end

      it '他ユーザーの view_count には影響しない' do
        FactoryBot.create(:sample_view_history, user: other_user, sample: sample, view_count: 5)

        described_class.record!(user: user, sample: sample)

        expect(described_class.find_by!(user: other_user, sample: sample).view_count).to eq(5)
      end
    end

    context '引数が不正な場合' do
      it 'user: を渡さないと ArgumentError になる' do
        expect { described_class.record!(sample: sample) }.to raise_error(ArgumentError, /missing keyword: :user/)
      end

      it 'sample: を渡さないと ArgumentError になる' do
        expect { described_class.record!(user: user) }.to raise_error(ArgumentError, /missing keyword: :sample/)
      end

      it 'userがnilの場合はActiveRecord::RecordInvalidになり、履歴は作られない' do
        expect { described_class.record!(user: nil, sample: sample) }.to raise_error(ActiveRecord::RecordInvalid)
        expect(described_class.count).to eq 0
      end
    end
  end
end