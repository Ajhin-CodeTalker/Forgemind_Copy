import time
import unittest
from unittest.mock import patch
from groq_pool import GroqPool

class PoolTests(unittest.TestCase):
    def test_rotation_and_cached_models(self):
        pool = GroqPool(['fake-one', 'fake-two'])
        with patch.object(pool, '_models', return_value=['vision']) as models, patch.object(pool, '_generate', return_value={'ok': True}) as generate:
            for _ in range(3):
                self.assertEqual(pool.describe('image', 'prompt', lambda x: x, time.monotonic()+2), {'ok': True})
            self.assertEqual(models.call_count, 2)
            self.assertEqual([call.args[0] for call in generate.call_args_list], ['fake-one', 'fake-two', 'fake-one'])
    def test_failure_cools_down_and_tries_next(self):
        pool = GroqPool(['fake-one', 'fake-two'])
        with patch.object(pool, '_models', side_effect=[TimeoutError(), ['vision']]), patch.object(pool, '_generate', return_value={'ok': True}):
            self.assertEqual(pool.describe('image', 'prompt', lambda x: x, time.monotonic()+2), {'ok': True})
            self.assertGreater(pool.states[0]['until'], time.monotonic())
    def test_no_supported_model(self):
        pool = GroqPool(['fake-one'])
        with patch.object(pool, '_models', return_value=[]), patch.object(pool, '_generate') as generate:
            self.assertIsNone(pool.describe('image', 'prompt', lambda x: x, time.monotonic()+2))
            generate.assert_not_called()

if __name__ == '__main__': unittest.main()
